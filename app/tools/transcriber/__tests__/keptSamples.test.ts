import { describe, expect, it } from 'vitest';
import { concatenateKeptSamples, keptIntervalsCoverWholeRecording } from '../lib/keptSamples';

describe('kept-sample concatenation', () => {
  it('reuses the decode buffer when the kept interval covers the whole recording', () => {
    const samples = new Float32Array([0.1, 0.2, 0.3, 0.4]) as Float32Array<ArrayBuffer>;
    const intervals = [{ start: 0, end: 4 / 16000 }];
    expect(keptIntervalsCoverWholeRecording(samples, 16000, intervals)).toBe(true);
    const kept = concatenateKeptSamples(samples, 16000, intervals);
    expect(kept).toBe(samples);
  });

  it('concatenates partial kept intervals into one new buffer without keeping slice clones', () => {
    const samples = new Float32Array([0, 1, 2, 3, 4, 5]) as Float32Array<ArrayBuffer>;
    const kept = concatenateKeptSamples(samples, 2, [
      { start: 0, end: 1 },
      { start: 2, end: 3 },
    ]);
    expect(kept).not.toBe(samples);
    expect(Array.from(kept)).toEqual([0, 1, 4, 5]);
  });
});
