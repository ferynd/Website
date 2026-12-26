// Preservation-safe artifact suppression for the "cleaned" output.
// Whisper/GPT-4o-transcribe-style ASR models sometimes hallucinate a short
// stock phrase ("Hold on.", "Thank you.") repeatedly across long silences or
// noise. Automatic removal is limited to a high-confidence artifact
// allowlist, grouped per speaker, and never applied to common conflict or
// repair phrases solely because they repeat. Uncertain mechanical repeats
// are reported as reviewable candidates instead of deleted. Raw output is
// always built from the un-suppressed segments upstream of this pass.

import type { SuppressionReport, TranscriptSegment } from './types';

export type SuppressionSensitivity = 'conservative' | 'aggressive';

export interface SuppressArtifactsResult {
  segments: TranscriptSegment[];
  report: SuppressionReport;
}

/* ------------------------------------------------------------ */
/* CONFIGURATION: suppression thresholds                         */
/* ------------------------------------------------------------ */

/** Only segments whose normalized text has fewer words than this are ever considered filler candidates. */
const MAX_WORDS_FOR_FILLER_CANDIDATE = 4;
/** Minimum repeat count for a group to be eligible for removal. */
const CONSERVATIVE_MIN_REPEATS = 5;
const AGGRESSIVE_MIN_REPEATS = 4;
/** Minimum time span (seconds) the group's occurrences must cover — rules out a tight burst of real repetition. */
const MIN_SPAN_SECONDS = 90;
/** Maximum coefficient of variation (stddev / mean) of successive-start gaps — rules out irregular, conversational spacing. */
const CONSERVATIVE_MAX_CV = 0.4;
const AGGRESSIVE_MAX_CV = 0.7;

/** High-confidence ASR hallucination / stock-caption phrases that may be auto-removed. */
const ARTIFACT_ALLOWLIST = new Set([
  'hold on',
  'thank you',
  'thanks for watching',
  'please subscribe',
  'subscribe',
  'like and subscribe',
  'the end',
  'music',
  'applause',
  'silence',
]);

/** Conflict/repair/acknowledgement phrases that must never be auto-removed solely because they repeat. */
const PRESERVATION_PHRASES = new Set([
  'okay',
  'ok',
  'yeah',
  'yes',
  'no',
  'sorry',
  'im sorry',
  'i am sorry',
  'i love you',
  'please stop',
  'i dont know',
  'i do not know',
  'stop',
  'wait',
  'help',
  'please',
]);

/** Lowercase, strip punctuation, collapse whitespace — the key used to group repeated short segments. */
export function normalizeSuppressionText(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function wordCount(normalized: string): number {
  return normalized.length === 0 ? 0 : normalized.split(' ').length;
}

function speakerKey(segment: TranscriptSegment): string {
  return (segment.resolvedSpeaker || segment.speaker || 'unknown').trim().toLowerCase() || 'unknown';
}

/**
 * Coefficient-of-variation regularity check. A group with fewer than 2 gaps
 * can't produce a meaningful variation figure (division by ~nothing), so in
 * that edge case regularity is treated as satisfied only when the span gate
 * already passed — it never removes a group on regularity grounds alone.
 */
function isRegular(gaps: number[], maxCv: number, spanOk: boolean): boolean {
  if (gaps.length < 2) return spanOk;

  const mean = gaps.reduce((sum, gap) => sum + gap, 0) / gaps.length;
  if (mean <= 0) return false;

  const variance = gaps.reduce((sum, gap) => sum + (gap - mean) ** 2, 0) / gaps.length;
  const coefficientOfVariation = Math.sqrt(variance) / mean;
  return coefficientOfVariation <= maxCv;
}

function groupLooksMechanical(
  members: { segment: TranscriptSegment; index: number }[],
  minRepeats: number,
  maxCv: number,
): { spanOk: boolean; first: TranscriptSegment; last: TranscriptSegment } | null {
  if (members.length < minRepeats) return null;
  const sorted = [...members].sort((a, b) => a.segment.start - b.segment.start);
  const first = sorted[0].segment;
  const last = sorted[sorted.length - 1].segment;
  const span = last.start - first.start;
  const spanOk = span >= MIN_SPAN_SECONDS;
  if (!spanOk) return null;

  const gaps: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    gaps.push(sorted[i].segment.start - sorted[i - 1].segment.start);
  }
  if (!isRegular(gaps, maxCv, spanOk)) return null;
  return { spanOk, first, last };
}

/**
 * Removes high-confidence hallucinated filler from `segments`. A group is
 * auto-removed only when it is a single speaker's allowlisted artifact
 * phrase AND it meets count, span, and regularity gates. Preservation
 * phrases and cross-speaker repetition are never auto-removed. Other
 * mechanical repeats are returned as reviewable candidates.
 */
export function suppressArtifacts(
  segments: TranscriptSegment[],
  sensitivity: SuppressionSensitivity,
): SuppressArtifactsResult {
  const minRepeats = sensitivity === 'aggressive' ? AGGRESSIVE_MIN_REPEATS : CONSERVATIVE_MIN_REPEATS;
  const maxCv = sensitivity === 'aggressive' ? AGGRESSIVE_MAX_CV : CONSERVATIVE_MAX_CV;

  const groups = new Map<string, { segment: TranscriptSegment; index: number }[]>();
  segments.forEach((segment, index) => {
    const normalized = normalizeSuppressionText(segment.text);
    if (normalized.length === 0) return;
    if (wordCount(normalized) >= MAX_WORDS_FOR_FILLER_CANDIDATE) return;

    const key = `${speakerKey(segment)}\0${normalized}`;
    const list = groups.get(key);
    if (list) {
      list.push({ segment, index });
    } else {
      groups.set(key, [{ segment, index }]);
    }
  });

  const removeIndices = new Set<number>();
  const removed: SuppressionReport['removed'] = [];
  const candidates: NonNullable<SuppressionReport['candidates']> = [];
  const removedSegments: TranscriptSegment[] = [];
  const boundaryTimes: number[] = [];

  for (const [key, members] of groups) {
    const [speaker, phrase] = key.split('\0');
    const mechanical = groupLooksMechanical(members, minRepeats, maxCv);
    if (!mechanical) continue;

    const sorted = [...members].sort((a, b) => a.segment.start - b.segment.start);
    if (PRESERVATION_PHRASES.has(phrase) || !ARTIFACT_ALLOWLIST.has(phrase)) {
      candidates.push({
        phrase,
        count: sorted.length,
        timeRange: [mechanical.first.start, mechanical.last.start],
        speaker,
      });
      continue;
    }

    for (const { index, segment } of sorted) {
      removeIndices.add(index);
      boundaryTimes.push(segment.start);
      removedSegments.push(segment);
    }
    removed.push({
      phrase,
      count: sorted.length,
      timeRange: [mechanical.first.start, mechanical.last.start],
      speaker,
    });
  }

  const keptSegments = segments.filter((_, index) => !removeIndices.has(index));
  boundaryTimes.sort((a, b) => a - b);
  removedSegments.sort((a, b) => a.start - b.start);

  return {
    segments: keptSegments,
    report: { removed, boundaryTimes, candidates, removedSegments },
  };
}

/** Reinserts previously suppressed segments into a cleaned segment list without rerunning ASR. */
export function restoreSuppressedSegments(
  cleaned: TranscriptSegment[],
  removed: TranscriptSegment[],
): TranscriptSegment[] {
  if (removed.length === 0) return cleaned;
  return [...cleaned, ...removed].sort((a, b) => a.start - b.start || a.end - b.end);
}
