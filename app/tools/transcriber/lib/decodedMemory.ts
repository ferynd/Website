// Pure decoded-memory estimator and preflight for Transcriber long-recording
// paths. Compressed file size is not a bound on browser PCM: a low-bitrate
// file under the 95 MB upload cap can still decode to hours of float32
// samples. Callers probe duration first, then refuse or warn before decode.
//
// Relative imports here deliberately (see note at top of ./settings.ts).

import { AUDIO_MONO_SAMPLE_RATE } from './decodeAudioMono16k';
import { OPENAI_PARALLEL_CHUNK_REQUESTS, WAV_PCM16_MONO_16K_BYTES_PER_SECOND } from './constants';

/** Documented maximum recording duration for client-side decode paths. */
export const MAX_DECODE_DURATION_SECONDS = 3 * 60 * 60;

/** Peak decoded working-set budget used by the preflight refusal. */
export const MAX_DECODED_PEAK_BYTES = 768 * 1024 * 1024;

/** One OpenAI chunk is capped near 20 MB of PCM16 WAV; used as the live encode slot size. */
const OPENAI_CHUNK_ENCODE_SLOT_BYTES = 20 * 1024 * 1024;

export interface DecodedMemoryEstimateInput {
  durationSec: number;
  /**
   * When true, silence removal may allocate a concatenated kept-sample copy
   * beside the decode. The default path (silence removal off) reuses the
   * decode buffer and does not count a second full-duration copy.
   */
  silenceRemoval?: boolean;
  /** How many encoded chunk/window WAVs may be alive at once. */
  parallelEncodedSlots?: number;
}

export interface DecodedMemoryEstimate {
  durationSec: number;
  decodedFloat32Bytes: number;
  concatenatedCopyBytes: number;
  encodedSlotBytes: number;
  peakBytes: number;
}

export type DecodedMemoryPreflight =
  | { ok: true; estimate: DecodedMemoryEstimate }
  | { ok: false; estimate: DecodedMemoryEstimate; reason: string };

function finiteDuration(durationSec: number): number {
  return Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 0;
}

/**
 * Estimates peak client memory for a full-file mono 16 kHz decode plus the
 * live encoded chunk/window slots. The estimate is intentionally conservative
 * (decode buffer + optional concatenated copy + parallel WAV slots) so a
 * refusal happens before provider spend.
 *
 * Silence removal off reuses the decode buffer (no concatenation copy).
 * Silence removal on still holds the decode and a concatenated kept-sample
 * buffer at the same time, so that extra full-duration copy is counted.
 */
export function estimateDecodedPeakMemory(input: DecodedMemoryEstimateInput): DecodedMemoryEstimate {
  const durationSec = finiteDuration(input.durationSec);
  const decodedFloat32Bytes = Math.ceil(durationSec * AUDIO_MONO_SAMPLE_RATE * 4);
  const concatenatedCopyBytes = input.silenceRemoval ? decodedFloat32Bytes : 0;
  const slots = Math.max(1, Math.floor(input.parallelEncodedSlots ?? OPENAI_PARALLEL_CHUNK_REQUESTS));
  const encodedSlotBytes = slots * OPENAI_CHUNK_ENCODE_SLOT_BYTES;
  // Steady peak is the decoded float32 buffer, an optional silence-trimmed copy,
  // and the in-flight encoded WAV slots. decodeToMono16k reuses the mono
  // channel buffer instead of slice()-copying it, and silence-removal-off
  // concatenation reuses that same decode buffer. The source ArrayBuffer is
  // released after decode and is not counted as a second full-duration copy.
  const peakBytes = decodedFloat32Bytes + concatenatedCopyBytes + encodedSlotBytes;
  return { durationSec, decodedFloat32Bytes, concatenatedCopyBytes, encodedSlotBytes, peakBytes };
}

/**
 * Peak encoded WAV bytes if every chunk were retained at once versus the
 * incremental encoder, which keeps only `parallelSlots` files alive.
 */
export function encodedChunkRetentionBytes(chunkCount: number, parallelSlots: number, chunkSeconds: number): {
  eagerBytes: number;
  incrementalBytes: number;
} {
  const count = Math.max(0, Math.floor(chunkCount));
  const slots = Math.max(1, Math.floor(parallelSlots));
  const perChunk = Math.max(0, chunkSeconds) * WAV_PCM16_MONO_16K_BYTES_PER_SECOND + 44;
  return {
    eagerBytes: count * perChunk,
    incrementalBytes: Math.min(count, slots) * perChunk,
  };
}

export function preflightDecodedMemory(input: DecodedMemoryEstimateInput): DecodedMemoryPreflight {
  const estimate = estimateDecodedPeakMemory(input);
  if (estimate.durationSec > MAX_DECODE_DURATION_SECONDS) {
    return {
      ok: false,
      estimate,
      reason: `This recording is ${Math.round(estimate.durationSec / 60)} minutes, over the ${MAX_DECODE_DURATION_SECONDS / 3600}-hour decoded-memory limit. Split it into shorter parts before transcribing.`,
    };
  }
  if (estimate.peakBytes > MAX_DECODED_PEAK_BYTES) {
    return {
      ok: false,
      estimate,
      reason: `Decoding this recording is estimated to need about ${Math.round(estimate.peakBytes / (1024 * 1024))} MB, over the ${Math.round(MAX_DECODED_PEAK_BYTES / (1024 * 1024))} MB browser-memory budget. Split the file or use a shorter recording.`,
    };
  }
  return { ok: true, estimate };
}
