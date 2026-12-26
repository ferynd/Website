// Pure kept-sample materialization for OpenAI long-recording preprocessing.
// Concatenation must not allocate a second full-duration PCM copy when the
// kept intervals already cover the whole recording, and partial concatenations
// copy with subarray views instead of per-interval slice() clones.
//
// Relative imports here deliberately (see note at top of ./settings.ts).

export interface KeptSampleInterval {
  start: number;
  end: number;
}

function sampleBounds(
  samples: Float32Array,
  sampleRate: number,
  startSec: number,
  endSec: number,
): { startSample: number; endSample: number } {
  const total = samples.length;
  const startSample = Math.max(0, Math.min(total, Math.round(startSec * sampleRate)));
  const endSample = Math.max(startSample, Math.min(total, Math.round(endSec * sampleRate)));
  return { startSample, endSample };
}

/** True when `intervals` keep every decoded sample, so concatenation can reuse the decode buffer. */
export function keptIntervalsCoverWholeRecording(
  samples: Float32Array,
  sampleRate: number,
  intervals: KeptSampleInterval[],
): boolean {
  if (intervals.length !== 1 || samples.length === 0) return false;
  const { startSample, endSample } = sampleBounds(samples, sampleRate, intervals[0].start, intervals[0].end);
  return startSample === 0 && endSample === samples.length;
}

/**
 * Builds the kept-sample buffer. When the intervals cover the whole recording,
 * returns `samples` itself (no extra PCM allocation). Otherwise concatenates
 * the kept ranges into one new buffer using subarray views.
 */
export function concatenateKeptSamples(
  samples: Float32Array<ArrayBuffer>,
  sampleRate: number,
  intervals: KeptSampleInterval[],
): Float32Array<ArrayBuffer> {
  if (keptIntervalsCoverWholeRecording(samples, sampleRate, intervals)) {
    return samples;
  }

  const totalLength = intervals.reduce((sum, iv) => {
    const { startSample, endSample } = sampleBounds(samples, sampleRate, iv.start, iv.end);
    return sum + (endSample - startSample);
  }, 0);
  const out = new Float32Array(totalLength) as Float32Array<ArrayBuffer>;
  let offset = 0;
  for (const iv of intervals) {
    const { startSample, endSample } = sampleBounds(samples, sampleRate, iv.start, iv.end);
    out.set(samples.subarray(startSample, endSample), offset);
    offset += endSample - startSample;
  }
  return out;
}
