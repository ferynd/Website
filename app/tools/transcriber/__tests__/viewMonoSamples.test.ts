import { describe, expect, it } from 'vitest';
import { sliceMonoSamples, viewMonoSamples } from '../lib/decodeAudioMono16k';

describe('mono sample views', () => {
  it('views a chunk without allocating a second PCM copy', () => {
    const samples = new Float32Array([0, 0.1, 0.2, 0.3, 0.4]) as Float32Array<ArrayBuffer>;
    const view = viewMonoSamples(samples, 1, 1, 4);
    expect(view.buffer).toBe(samples.buffer);
    expect(view.byteOffset).toBe(samples.byteOffset + Float32Array.BYTES_PER_ELEMENT);
    expect(Array.from(view)).toEqual([samples[1], samples[2], samples[3]]);
  });

  it('still copies when an independent slice is required', () => {
    const samples = new Float32Array([0, 0.1, 0.2, 0.3]) as Float32Array<ArrayBuffer>;
    const slice = sliceMonoSamples(samples, 1, 1, 3);
    expect(slice.buffer).not.toBe(samples.buffer);
    expect(Array.from(slice)).toEqual([samples[1], samples[2]]);
  });
});
