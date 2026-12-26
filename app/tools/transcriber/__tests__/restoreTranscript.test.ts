import { describe, expect, it } from 'vitest';
import { fingerprintContent } from '../lib/stageCacheKeys';
import {
  canRestoreSuppressedIntoCleaned,
  classificationInputAfterRestore,
  rebuildTranscriptAfterRestore,
} from '../lib/restoreTranscript';
import type { TaggedTranscriptSegment } from '../lib/types';

function seg(start: number, end: number, speaker: string, text: string, id: string): TaggedTranscriptSegment {
  return { start, end, speaker, text, id };
}

const settings = {
  suppressionEnabled: true,
  suppressionSensitivity: 'conservative' as const,
  cleanupEnabled: true,
  cleanupModel: 'gemini-2.5-flash',
  cleanupChunkSeconds: 900,
  mergeTurnsEnabled: true,
  mergeGapSeconds: 2.5,
};

describe('restore suppressed phrases', () => {
  it('rebuilds turn blocks from the restored transcript and refreshes classification input', () => {
    const kept = [seg(5, 8, 'Kait', 'I really think we should talk about this later tonight.', 's0')];
    const removed = [seg(0, 1, 'Unknown', 'Hold on.', 's1'), seg(20, 21, 'Unknown', 'Hold on.', 's2')];
    const suppressedBlocks = rebuildTranscriptAfterRestore({
      cleanedSegments: kept,
      removedSegments: [],
      mergeTurnsEnabled: true,
      mergeGapSeconds: 2.5,
    });
    const restored = rebuildTranscriptAfterRestore({
      cleanedSegments: kept,
      removedSegments: removed,
      mergeTurnsEnabled: true,
      mergeGapSeconds: 2.5,
    });

    expect(restored.cleanedSegments).toHaveLength(3);
    expect(restored.cleanedText).toMatch(/Hold on/);
    expect(fingerprintContent(restored.turnBlocks)).not.toBe(fingerprintContent(suppressedBlocks.turnBlocks));

    const previous = classificationInputAfterRestore({
      previous: {
        blocks: suppressedBlocks.turnBlocks,
        contextNotes: '',
        cacheKeyBase: 'old',
        attemptKey: 'attempt-1',
      },
      restoredBlocks: suppressedBlocks.turnBlocks,
      settings,
    });
    const refreshed = classificationInputAfterRestore({
      previous,
      restoredBlocks: restored.turnBlocks,
      settings,
    });

    expect(refreshed.blocks.map((block) => block.text).join(' ')).toMatch(/Hold on/);
    expect(refreshed.cacheKeyBase).not.toBe(previous.cacheKeyBase);
    expect(refreshed.cacheKeyBase).toContain(fingerprintContent(restored.turnBlocks));
    expect(refreshed.blocks.every((block) => block.tag === undefined)).toBe(true);
  });

  it('refuses restoration when recovery completed with raw output only', () => {
    const removed = [seg(0, 1, 'Unknown', 'Hold on.', 's1'), seg(20, 21, 'Unknown', 'Hold on.', 's2')];
    const fragment = rebuildTranscriptAfterRestore({
      cleanedSegments: [],
      removedSegments: removed,
      mergeTurnsEnabled: true,
      mergeGapSeconds: 2.5,
    });
    expect(fragment.cleanedText).toMatch(/Hold on/);
    expect(fragment.cleanedSegments).toHaveLength(2);
    expect(
      canRestoreSuppressedIntoCleaned({
        cleanedText: null,
        cleanedSegmentCount: 0,
        removedSegmentCount: 2,
      }),
    ).toBe(false);
    expect(
      canRestoreSuppressedIntoCleaned({
        cleanedText: '[00:00:05] Kait: hello',
        cleanedSegmentCount: 1,
        removedSegmentCount: 2,
      }),
    ).toBe(true);
  });
});
