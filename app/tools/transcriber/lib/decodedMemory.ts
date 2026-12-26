// Pure decoded-memory estimator and preflight for Transcriber long-recording
// paths. Compressed file size is not a bound on browser PCM: a low-bitrate
// file under the 95 MB upload cap can still decode to hours of float32
// samples. Callers probe duration first, then refuse or warn before decode.
//
// Relative imports here deliberately (see note at top of ./settings.ts).

import { AUDIO_MONO_SAMPLE_RATE } from './decodeAudioMono16k';
import {
  OPENAI_CHUNK_MAX_BYTES,
  OPENAI_PARALLEL_CHUNK_REQUESTS,
  WAV_PCM16_MONO_16K_BYTES_PER_SECOND,
} from './constants';

/** Documented maximum recording duration for client-side decode paths. */
export const MAX_DECODE_DURATION_SECONDS = 3 * 60 * 60;

/** Peak decoded working-set budget used by the preflight refusal. */
export const MAX_DECODED_PEAK_BYTES = 768 * 1024 * 1024;

/** One OpenAI chunk is capped near 20 MB of PCM16 WAV; used as the live encode slot size. */
const OPENAI_CHUNK_ENCODE_SLOT_BYTES = 20 * 1024 * 1024;

/** When a header probe cannot name the channel count, budget as stereo. */
export const UNKNOWN_DECODE_CHANNEL_COUNT = 2;

export interface DecodedMemoryEstimateInput {
  durationSec: number;
  /**
   * Source channel count. Decode keeps every channel until downmix, so a
   * stereo file holds two full-duration PCM buffers plus the mono output.
   * Omitted values stay mono so the documented 3-hour phone-recording path
   * remains the default estimate.
   */
  channelCount?: number;
  /**
   * When true, silence removal may allocate a concatenated kept-sample copy
   * beside the decode. The default path (silence removal off) reuses the
   * decode buffer and does not count a second full-duration copy.
   */
  silenceRemoval?: boolean;
  /** How many encoded chunk/window WAVs may be alive at once. */
  parallelEncodedSlots?: number;
  /**
   * OpenAI speed-up factor. The default of 1 encodes from views of the
   * recording buffer. Values above 1 allocate per-slot source and render
   * buffers sized from the pre-speed-up duration of a final-capped chunk.
   */
  speedFactor?: number;
}

export interface DecodedMemoryEstimate {
  durationSec: number;
  channelCount: number;
  decodedFloat32Bytes: number;
  downmixCopyBytes: number;
  concatenatedCopyBytes: number;
  encoderPcmBytes: number;
  encodedSlotBytes: number;
  peakBytes: number;
}

export type DecodedMemoryPreflight =
  | { ok: true; estimate: DecodedMemoryEstimate }
  | { ok: false; estimate: DecodedMemoryEstimate; reason: string };

function finiteDuration(durationSec: number): number {
  return Number.isFinite(durationSec) && durationSec > 0 ? durationSec : 0;
}

function finiteChannelCount(channelCount: number | undefined): number {
  if (!Number.isFinite(channelCount) || channelCount === undefined) return 1;
  return Math.max(1, Math.min(32, Math.floor(channelCount)));
}

/**
 * Estimates peak client memory for a full-file 16 kHz decode plus the
 * live encoded chunk/window slots. The estimate is intentionally conservative
 * (decode buffers + optional downmix/concatenated copies + parallel WAV slots)
 * so a refusal happens before provider spend.
 *
 * Mono decode reuses the channel buffer. Multichannel decode keeps every
 * AudioBuffer channel live while downmix allocates a full-duration mono copy.
 * Silence removal off reuses the mono decode buffer (no concatenation copy).
 * Silence removal on still holds the decode and a concatenated kept-sample
 * buffer at the same time, so that extra full-duration copy is counted.
 */
export function estimateDecodedPeakMemory(input: DecodedMemoryEstimateInput): DecodedMemoryEstimate {
  const durationSec = finiteDuration(input.durationSec);
  const channelCount = finiteChannelCount(input.channelCount);
  const monoFloat32Bytes = Math.ceil(durationSec * AUDIO_MONO_SAMPLE_RATE * 4);
  const decodedFloat32Bytes = monoFloat32Bytes * channelCount;
  const downmixCopyBytes = channelCount > 1 ? monoFloat32Bytes : 0;
  const concatenatedCopyBytes = input.silenceRemoval ? monoFloat32Bytes : 0;
  const slots = Math.max(1, Math.floor(input.parallelEncodedSlots ?? OPENAI_PARALLEL_CHUNK_REQUESTS));
  const encodedSlotBytes = slots * OPENAI_CHUNK_ENCODE_SLOT_BYTES;
  const speedFactor = Number.isFinite(input.speedFactor) && (input.speedFactor ?? 1) > 1 ? (input.speedFactor as number) : 1;
  // planChunks caps the FINAL WAV. Speed-up therefore reads a source range
  // multiplied by speedFactor. PCM16 WAV bytes * 2 = float32 bytes.
  // applySpeedFactor copies that source PCM and keeps the rendered output
  // alive beside it for each in-flight encoder.
  const finalChunkFloat32Bytes = OPENAI_CHUNK_MAX_BYTES * 2;
  const sourceChunkFloat32Bytes = Math.ceil(finalChunkFloat32Bytes * speedFactor);
  const encoderPcmBytes =
    speedFactor > 1 ? slots * (sourceChunkFloat32Bytes + finalChunkFloat32Bytes) : 0;
  // Steady peak is the decoded float32 channels, an optional downmix copy,
  // an optional silence-trimmed copy, optional speed-up render buffers, and
  // the in-flight encoded WAV slots. Default-speed encoding views the
  // recording instead of cloning each chunk, so those views are not counted.
  const peakBytes =
    decodedFloat32Bytes + downmixCopyBytes + concatenatedCopyBytes + encoderPcmBytes + encodedSlotBytes;
  return {
    durationSec,
    channelCount,
    decodedFloat32Bytes,
    downmixCopyBytes,
    concatenatedCopyBytes,
    encoderPcmBytes,
    encodedSlotBytes,
    peakBytes,
  };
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

/**
 * OpenAI preprocessing decodes in the browser when the file exceeds the
 * single-upload cap, even if duration metadata is missing. Admission must
 * refuse that path rather than decode first to learn the duration.
 */
export function shouldRefuseUnknownDurationDecode(input: {
  preprocessing: boolean;
  durationSec: number | null;
  fileSize: number;
  uploadCapBytes: number;
}): boolean {
  return input.preprocessing && input.durationSec === null && input.fileSize > input.uploadCapBytes;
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
