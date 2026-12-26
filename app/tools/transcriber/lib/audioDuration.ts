// Browser helper to probe a File's audio duration before a decoded-memory
// preflight or Gemini direct-transcription run. Admission uses metadata only:
// an <audio> element, then container headers. A full decodeAudioData probe
// would allocate PCM before the memory check can refuse the recording.
//
// Header parsers are unit-tested. The <audio> element path depends on browser
// APIs that jsdom/vitest don't implement meaningfully.

import { detectAudioContainer, HEADER_PROBE_BYTES } from './audioChannels';

/* ------------------------------------------------------------ */
/* CONFIGURATION: <audio> metadata probe timeout                 */
/* ------------------------------------------------------------ */

/** A stalled/broken object URL should never hang the pipeline indefinitely. */
const AUDIO_METADATA_TIMEOUT_MS = 10_000;

function isUsableDuration(duration: number): boolean {
  return Number.isFinite(duration) && duration > 0;
}

function u16le(bytes: Uint8Array, offset: number): number {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function u32le(bytes: Uint8Array, offset: number): number {
  return (bytes[offset] | (bytes[offset + 1] << 8) | (bytes[offset + 2] << 16) | (bytes[offset + 3] << 24)) >>> 0;
}

function u32be(bytes: Uint8Array, offset: number): number {
  return ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
}

function ascii(bytes: Uint8Array, offset: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(offset, offset + length));
}

function parseWavDurationSeconds(bytes: Uint8Array): number | null {
  if (bytes.length < 36 || ascii(bytes, 0, 4) !== 'RIFF' || ascii(bytes, 8, 4) !== 'WAVE') return null;
  let offset = 12;
  let byteRate = 0;
  let dataSize = 0;
  while (offset + 8 <= bytes.length) {
    const id = ascii(bytes, offset, 4);
    const size = u32le(bytes, offset + 4);
    if (id === 'fmt ' && offset + 16 <= bytes.length) {
      byteRate = u32le(bytes, offset + 16);
      if (byteRate <= 0) {
        const channels = u16le(bytes, offset + 10);
        const sampleRate = u32le(bytes, offset + 12);
        const bits = u16le(bytes, offset + 22);
        if (channels > 0 && sampleRate > 0 && bits > 0) byteRate = sampleRate * channels * (bits / 8);
      }
    } else if (id === 'data') {
      dataSize = size;
      break;
    }
    offset += 8 + Math.max(0, size) + (size % 2);
  }
  if (byteRate <= 0 || dataSize <= 0) return null;
  const duration = dataSize / byteRate;
  return isUsableDuration(duration) ? duration : null;
}

function findFourCc(bytes: Uint8Array, fourCc: string): number {
  for (let i = 0; i + 4 <= bytes.length; i++) {
    if (ascii(bytes, i, 4) === fourCc) return i;
  }
  return -1;
}

function parseMvhdDuration(bytes: Uint8Array, boxStart: number, boxEnd: number): number | null {
  if (boxStart + 24 > boxEnd || boxStart + 24 > bytes.length) return null;
  const version = bytes[boxStart + 8];
  if (version === 1) {
    if (boxStart + 32 > boxEnd || boxStart + 32 > bytes.length) return null;
    const timescale = u32be(bytes, boxStart + 28);
    const durationHi = u32be(bytes, boxStart + 32);
    const durationLo = u32be(bytes, boxStart + 36);
    if (timescale <= 0) return null;
    const duration = durationHi * 2 ** 32 + durationLo;
    const seconds = duration / timescale;
    return isUsableDuration(seconds) ? seconds : null;
  }
  const timescale = u32be(bytes, boxStart + 20);
  const duration = u32be(bytes, boxStart + 24);
  if (timescale <= 0) return null;
  const seconds = duration / timescale;
  return isUsableDuration(seconds) ? seconds : null;
}

function walkMp4Duration(bytes: Uint8Array, start: number, end: number): number | null {
  let offset = start;
  while (offset + 8 <= end) {
    let size = u32be(bytes, offset);
    const type = ascii(bytes, offset + 4, 4);
    if (size === 1) return null;
    if (size === 0) size = end - offset;
    if (size < 8 || offset + size > end) break;
    if (type === 'mvhd') return parseMvhdDuration(bytes, offset, offset + size);
    if (type === 'moov' || type === 'trak' || type === 'mdia') {
      const nested = walkMp4Duration(bytes, offset + 8, offset + size);
      if (nested !== null) return nested;
    }
    offset += size;
  }
  return null;
}

function parseMp4DurationSeconds(bytes: Uint8Array): number | null {
  if (bytes.length < 8) return null;
  if (detectAudioContainer(bytes) === 'mp4') return walkMp4Duration(bytes, 0, bytes.length);
  const moovTypeAt = findFourCc(bytes, 'moov');
  if (moovTypeAt >= 4) return walkMp4Duration(bytes, moovTypeAt - 4, bytes.length);
  const mvhdTypeAt = findFourCc(bytes, 'mvhd');
  if (mvhdTypeAt >= 4) return parseMvhdDuration(bytes, mvhdTypeAt - 4, bytes.length);
  return null;
}

/**
 * Duration from container headers only. Never decodes PCM. Unknown
 * containers return null so admission can refuse or skip decode.
 */
export function parseAudioDurationSeconds(bytes: Uint8Array): number | null {
  const container = detectAudioContainer(bytes);
  if (container === 'wav') return parseWavDurationSeconds(bytes);
  if (container === 'mp4') return parseMp4DurationSeconds(bytes);
  if (container === 'unknown') return parseMp4DurationSeconds(bytes);
  return null;
}

/** Prefer a finite <audio> duration, then a header duration. Never decode. */
export function resolveAdmissionDuration(
  elementDuration: number | null,
  headerDuration: number | null,
): number | null {
  if (elementDuration !== null && isUsableDuration(elementDuration)) return elementDuration;
  if (headerDuration !== null && isUsableDuration(headerDuration)) return headerDuration;
  return null;
}

/** Loads `file` into a hidden <audio> element and resolves with its duration once metadata is available, or null on error/timeout. Always revokes the object URL it creates. */
function probeViaAudioElement(file: File): Promise<number | null> {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(file);
    const audio = new Audio();
    let settled = false;

    const finish = (result: number | null) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      audio.removeAttribute('src');
      audio.load();
      URL.revokeObjectURL(url);
      resolve(result);
    };

    const timer = setTimeout(() => finish(null), AUDIO_METADATA_TIMEOUT_MS);

    audio.preload = 'metadata';
    audio.onloadedmetadata = () => finish(isUsableDuration(audio.duration) ? audio.duration : null);
    audio.onerror = () => finish(null);
    audio.src = url;
  });
}

async function readSlice(file: Blob, start: number, end: number): Promise<Uint8Array> {
  const buffer = await file.slice(start, end).arrayBuffer();
  return new Uint8Array(buffer);
}

async function probeViaContainerHeaders(file: File): Promise<number | null> {
  const head = await readSlice(file, 0, Math.min(file.size, HEADER_PROBE_BYTES));
  const fromHead = parseAudioDurationSeconds(head);
  if (fromHead !== null) return fromHead;
  if (file.size > HEADER_PROBE_BYTES && detectAudioContainer(head) === 'mp4') {
    const tail = await readSlice(file, Math.max(0, file.size - HEADER_PROBE_BYTES), file.size);
    return parseAudioDurationSeconds(tail);
  }
  return null;
}

/**
 * Probes an audio File's duration in seconds from metadata only. Tries the
 * cheap `<audio>` element path first, then WAV/MP4 headers. Returns null
 * (never throws) if both fail — callers refuse or skip client-side decode
 * rather than allocating PCM just to learn the duration.
 */
export async function probeAudioDuration(file: File): Promise<number | null> {
  const viaElement = await probeViaAudioElement(file);
  if (viaElement !== null) return viaElement;
  return probeViaContainerHeaders(file);
}