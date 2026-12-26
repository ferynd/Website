// Rebuild the cleaned transcript after restoring suppressed phrases, and
// refresh the classification-stage input so a later re-run tags the restored
// text instead of the suppressed version.
//
// Relative imports here deliberately (see note at top of ./settings.ts).

import { formatCleanTranscript } from './formatCleanTranscript';
import { buildTranscriptText } from './formatTranscript';
import { mergeTurns } from './mergeTurns';
import { buildClassifyKeyBase, fingerprintContent } from './stageCacheKeys';
import { restoreSuppressedSegments } from './suppressArtifacts';
import type { TranscriberSettings } from './settings';
import type { TaggedTranscriptSegment, TurnBlock } from './types';

export interface RestoreTranscriptInput {
  cleanedSegments: TaggedTranscriptSegment[];
  removedSegments: TaggedTranscriptSegment[];
  mergeTurnsEnabled: boolean;
  mergeGapSeconds: number;
}

export interface RestoredTranscript {
  cleanedSegments: TaggedTranscriptSegment[];
  turnBlocks: TurnBlock[];
  cleanedText: string;
}

export interface ClassificationInputSnapshot {
  blocks: TurnBlock[];
  contextNotes: string;
  cacheKeyBase: string;
  attemptKey: string;
}

function stripTag<T extends { tag?: unknown }>(item: T): Omit<T, 'tag'> {
  const rest = { ...item };
  delete rest.tag;
  return rest;
}

function blocksFromSegments(
  segments: TaggedTranscriptSegment[],
  mergeTurnsEnabled: boolean,
  mergeGapSeconds: number,
): TurnBlock[] {
  const untagged = segments.map((segment) => stripTag(segment) as TaggedTranscriptSegment);
  if (mergeTurnsEnabled) {
    return mergeTurns(untagged, { maxGapSeconds: mergeGapSeconds, boundaryTimes: [] });
  }
  return untagged.map((seg) => ({
    ...(seg.id ? { id: seg.id, segmentIds: [seg.id] } : {}),
    start: seg.start,
    end: seg.end,
    speaker: seg.speaker,
    text: seg.text,
    segmentCount: 1,
  }));
}

/** Restore is only valid when a cleaned transcript still holds the kept segments. */
export function canRestoreSuppressedIntoCleaned(input: {
  cleanedText: string | null;
  cleanedSegmentCount: number;
  removedSegmentCount: number;
}): boolean {
  return Boolean(input.cleanedText) && input.cleanedSegmentCount > 0 && input.removedSegmentCount > 0;
}

/** Reinserts suppressed segments and rebuilds untagged turn blocks / cleaned text. */
export function rebuildTranscriptAfterRestore(input: RestoreTranscriptInput): RestoredTranscript {
  const restored = restoreSuppressedSegments(input.cleanedSegments, input.removedSegments).map(
    (segment) => stripTag(segment) as TaggedTranscriptSegment,
  );
  const turnBlocks = blocksFromSegments(restored, input.mergeTurnsEnabled, input.mergeGapSeconds);
  const cleanedText = input.mergeTurnsEnabled ? formatCleanTranscript(turnBlocks) : buildTranscriptText(restored);
  return { cleanedSegments: restored, turnBlocks, cleanedText };
}

/** Classification input for the restored transcript, with a cache key that cannot hit the suppressed run. */
export function classificationInputAfterRestore(params: {
  previous: ClassificationInputSnapshot;
  restoredBlocks: TurnBlock[];
  settings: Pick<
    TranscriberSettings,
    | 'suppressionEnabled'
    | 'suppressionSensitivity'
    | 'cleanupEnabled'
    | 'cleanupModel'
    | 'cleanupChunkSeconds'
    | 'mergeTurnsEnabled'
    | 'mergeGapSeconds'
  >;
}): ClassificationInputSnapshot {
  const blocks = params.restoredBlocks.map((block) => stripTag(block) as TurnBlock);
  return {
    blocks,
    contextNotes: params.previous.contextNotes,
    attemptKey: params.previous.attemptKey,
    cacheKeyBase: buildClassifyKeyBase({
      attemptKey: params.previous.attemptKey,
      settings: params.settings,
      blocksFingerprint: fingerprintContent(blocks),
      contextNotes: params.previous.contextNotes,
    }),
  };
}
