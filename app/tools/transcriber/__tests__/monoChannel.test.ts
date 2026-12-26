import { describe, expect, it } from 'vitest';
import { canReuseMonoChannel, reuseOrCopyMonoChannel } from '../lib/monoChannel';

describe('mono channel reuse', () => {
  it('reuses a standalone decoded channel instead of allocating a second full copy', () => {
    const channel = new Float32Array([0.1, 0.2, 0.3]) as Float32Array<ArrayBuffer>;
    expect(canReuseMonoChannel(channel)).toBe(true);
    expect(reuseOrCopyMonoChannel(channel)).toBe(channel);
  });

  it('copies a view into a larger buffer so later edits cannot leak neighboring samples', () => {
    const backing = new Float32Array([9, 0.1, 0.2, 8]);
    const view = backing.subarray(1, 3);
    expect(canReuseMonoChannel(view)).toBe(false);
    const copied = reuseOrCopyMonoChannel(view);
    expect(copied).not.toBe(view);
    expect(copied[0]).toBeCloseTo(0.1);
    expect(copied[1]).toBeCloseTo(0.2);
  });
});
