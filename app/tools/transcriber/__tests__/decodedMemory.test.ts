import { describe, expect, it } from 'vitest';
import {
  encodedChunkRetentionBytes,
  estimateDecodedPeakMemory,
  MAX_DECODE_DURATION_SECONDS,
  MAX_DECODED_PEAK_BYTES,
  preflightDecodedMemory,
  shouldRefuseUnknownDurationDecode,
} from '../lib/decodedMemory';

describe('decoded memory preflight', () => {
  it('grows peak memory with duration and stays under the budget at the documented maximum', () => {
    const halfHour = estimateDecodedPeakMemory({ durationSec: 30 * 60 });
    const threeHour = estimateDecodedPeakMemory({ durationSec: MAX_DECODE_DURATION_SECONDS });
    expect(threeHour.peakBytes).toBeGreaterThan(halfHour.peakBytes);
    expect(threeHour.peakBytes).toBeLessThanOrEqual(MAX_DECODED_PEAK_BYTES);
    expect(preflightDecodedMemory({ durationSec: MAX_DECODE_DURATION_SECONDS }).ok).toBe(true);
    // Decode reuses the mono channel buffer, so the default 3h path stays one
    // float32 copy (~659 MiB) plus encoded slots, under the 768 MiB budget.
    expect(threeHour.decodedFloat32Bytes).toBe(MAX_DECODE_DURATION_SECONDS * 16000 * 4);
    expect(threeHour.concatenatedCopyBytes).toBe(0);
    expect(threeHour.downmixCopyBytes).toBe(0);
    expect(threeHour.encoderPcmBytes).toBe(0);
    expect(threeHour.peakBytes).toBe(threeHour.decodedFloat32Bytes + threeHour.encodedSlotBytes);
  });

  it('counts speed-up encoder buffers and still allows the default viewed encode path', () => {
    const viewed = estimateDecodedPeakMemory({ durationSec: MAX_DECODE_DURATION_SECONDS, speedFactor: 1 });
    const sped = estimateDecodedPeakMemory({ durationSec: MAX_DECODE_DURATION_SECONDS, speedFactor: 1.25 });
    expect(viewed.encoderPcmBytes).toBe(0);
    expect(preflightDecodedMemory({ durationSec: MAX_DECODE_DURATION_SECONDS, speedFactor: 1 }).ok).toBe(true);
    expect(sped.encoderPcmBytes).toBeGreaterThan(0);
    expect(sped.peakBytes).toBeGreaterThan(viewed.peakBytes);
  });

  it('sizes speed-up encoder buffers from the pre-speed-up source of a final-capped chunk', () => {
    const durationSec = 110 * 60;
    const speedFactor = 1.5;
    const parallelEncodedSlots = 4;
    const finalChunkFloat32Bytes = 20 * 1024 * 1024 * 2;
    const sourceChunkFloat32Bytes = Math.ceil(finalChunkFloat32Bytes * speedFactor);
    const estimate = estimateDecodedPeakMemory({
      durationSec,
      speedFactor,
      parallelEncodedSlots,
      silenceRemoval: false,
    });
    expect(estimate.encoderPcmBytes).toBe(
      parallelEncodedSlots * (sourceChunkFloat32Bytes + finalChunkFloat32Bytes),
    );
    expect(estimate.peakBytes).toBeGreaterThan(MAX_DECODED_PEAK_BYTES);
    const refused = preflightDecodedMemory({
      durationSec,
      speedFactor,
      parallelEncodedSlots,
      silenceRemoval: false,
    });
    expect(refused.ok).toBe(false);
    if (!refused.ok) expect(refused.reason).toMatch(/browser-memory budget/);
  });

  it('counts stereo decode channels plus the mono downmix copy', () => {
    const stereo = estimateDecodedPeakMemory({
      durationSec: MAX_DECODE_DURATION_SECONDS,
      channelCount: 2,
    });
    expect(stereo.decodedFloat32Bytes).toBe(MAX_DECODE_DURATION_SECONDS * 16000 * 4 * 2);
    expect(stereo.downmixCopyBytes).toBe(MAX_DECODE_DURATION_SECONDS * 16000 * 4);
    expect(stereo.peakBytes).toBeGreaterThan(MAX_DECODED_PEAK_BYTES);
    const refused = preflightDecodedMemory({
      durationSec: MAX_DECODE_DURATION_SECONDS,
      channelCount: 2,
    });
    expect(refused.ok).toBe(false);
    if (!refused.ok) expect(refused.reason).toMatch(/browser-memory budget/);
  });

  it('refuses an oversized OpenAI file when metadata cannot name the duration', () => {
    expect(
      shouldRefuseUnknownDurationDecode({
        preprocessing: true,
        durationSec: null,
        fileSize: 26 * 1024 * 1024,
        uploadCapBytes: 25 * 1024 * 1024,
      }),
    ).toBe(true);
    expect(
      shouldRefuseUnknownDurationDecode({
        preprocessing: true,
        durationSec: null,
        fileSize: 1024,
        uploadCapBytes: 25 * 1024 * 1024,
      }),
    ).toBe(false);
    expect(
      shouldRefuseUnknownDurationDecode({
        preprocessing: true,
        durationSec: 60,
        fileSize: 26 * 1024 * 1024,
        uploadCapBytes: 25 * 1024 * 1024,
      }),
    ).toBe(false);
  });

  it('refuses a recording longer than the documented duration cap before decode', () => {
    const result = preflightDecodedMemory({ durationSec: MAX_DECODE_DURATION_SECONDS + 1 });
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.reason).toMatch(/decoded-memory limit/);
  });

  it('counts a concatenated silence-removal copy in the peak estimate', () => {
    const plain = estimateDecodedPeakMemory({ durationSec: 3600, silenceRemoval: false });
    const trimmed = estimateDecodedPeakMemory({ durationSec: 3600, silenceRemoval: true });
    expect(plain.concatenatedCopyBytes).toBe(0);
    expect(trimmed.concatenatedCopyBytes).toBe(plain.decodedFloat32Bytes);
    expect(trimmed.peakBytes).toBeGreaterThan(plain.peakBytes);
  });

  it('refuses a three-hour recording when silence removal would keep a second full PCM copy', () => {
    const withSilenceRemoval = preflightDecodedMemory({
      durationSec: MAX_DECODE_DURATION_SECONDS,
      silenceRemoval: true,
    });
    expect(withSilenceRemoval.ok).toBe(false);
    if (!withSilenceRemoval.ok) expect(withSilenceRemoval.reason).toMatch(/browser-memory budget/);
  });

  it('keeps incremental encoded-chunk retention bounded by parallel slots, not duration', () => {
    const short = encodedChunkRetentionBytes(4, 4, 600);
    const long = encodedChunkRetentionBytes(24, 4, 600);
    expect(long.eagerBytes).toBeGreaterThan(short.eagerBytes);
    expect(long.incrementalBytes).toBe(short.incrementalBytes);
    expect(long.incrementalBytes).toBeLessThan(long.eagerBytes);
  });
});
