// Probe an audio file's channel count from container headers so the
// decoded-memory preflight can count multichannel PCM before decode.
// A full Web Audio decode would already allocate those buffers.
//
// Relative imports here deliberately (see note at top of ./settings.ts).

export const HEADER_PROBE_BYTES = 512 * 1024;

export type AudioContainerKind = 'wav' | 'ogg' | 'mp4' | 'adts' | 'mp3' | 'webm' | 'unknown';

function u16le(bytes: Uint8Array, offset: number): number {
  return bytes[offset] | (bytes[offset + 1] << 8);
}

function u16be(bytes: Uint8Array, offset: number): number {
  return (bytes[offset] << 8) | bytes[offset + 1];
}

function u32be(bytes: Uint8Array, offset: number): number {
  return ((bytes[offset] << 24) | (bytes[offset + 1] << 16) | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0;
}

function ascii(bytes: Uint8Array, offset: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(offset, offset + length));
}

function usableChannels(value: number): number | null {
  return Number.isInteger(value) && value >= 1 && value <= 32 ? value : null;
}

function looksLikeMp4(bytes: Uint8Array): boolean {
  if (bytes.length < 8) return false;
  const type = ascii(bytes, 4, 4);
  return type === 'ftyp' || type === 'moov' || type === 'mdat' || type === 'free' || type === 'skip' || type === 'wide';
}

function looksLikeAdts(bytes: Uint8Array): boolean {
  return bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xf6) === 0xf0;
}

function looksLikeMp3(bytes: Uint8Array): boolean {
  if (bytes.length >= 3 && ascii(bytes, 0, 3) === 'ID3') return true;
  return bytes.length >= 2 && bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0 && !looksLikeAdts(bytes);
}

function looksLikeWebm(bytes: Uint8Array): boolean {
  return bytes.length >= 4 && bytes[0] === 0x1a && bytes[1] === 0x45 && bytes[2] === 0xdf && bytes[3] === 0xa3;
}

/** Identify the container from a header (or trailer) window before parsing. */
export function detectAudioContainer(bytes: Uint8Array): AudioContainerKind {
  if (bytes.length >= 12 && ascii(bytes, 0, 4) === 'RIFF' && ascii(bytes, 8, 4) === 'WAVE') return 'wav';
  if (bytes.length >= 4 && ascii(bytes, 0, 4) === 'OggS') return 'ogg';
  if (looksLikeMp4(bytes)) return 'mp4';
  if (looksLikeWebm(bytes)) return 'webm';
  if (looksLikeAdts(bytes)) return 'adts';
  if (looksLikeMp3(bytes)) return 'mp3';
  return 'unknown';
}

function parseWavChannels(bytes: Uint8Array): number | null {
  if (bytes.length < 36 || ascii(bytes, 0, 4) !== 'RIFF' || ascii(bytes, 8, 4) !== 'WAVE') return null;
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const id = ascii(bytes, offset, 4);
    const size = bytes[offset + 4] | (bytes[offset + 5] << 8) | (bytes[offset + 6] << 16) | (bytes[offset + 7] << 24);
    if (id === 'fmt ' && offset + 10 < bytes.length) return usableChannels(u16le(bytes, offset + 10));
    offset += 8 + Math.max(0, size) + (size % 2);
  }
  return null;
}

function skipId3(bytes: Uint8Array): number {
  if (bytes.length < 10 || ascii(bytes, 0, 3) !== 'ID3') return 0;
  const size = ((bytes[6] & 0x7f) << 21) | ((bytes[7] & 0x7f) << 14) | ((bytes[8] & 0x7f) << 7) | (bytes[9] & 0x7f);
  return Math.min(bytes.length, 10 + size);
}

function mpegLayer(byte: number): number {
  return (byte >> 1) & 0x3;
}

function mpegVersionReserved(byte: number): boolean {
  return ((byte >> 3) & 0x3) === 1;
}

function parseMp3Channels(bytes: Uint8Array): number | null {
  let offset = skipId3(bytes);
  const scanEnd = Math.min(bytes.length, offset + 4096);
  while (offset + 4 <= scanEnd) {
    const b1 = bytes[offset + 1];
    if (bytes[offset] === 0xff && (b1 & 0xe0) === 0xe0 && !mpegVersionReserved(b1) && mpegLayer(b1) !== 0) {
      const bitrateIndex = (bytes[offset + 2] >> 4) & 0xf;
      const sampleRateIndex = (bytes[offset + 2] >> 2) & 0x3;
      if (bitrateIndex !== 0 && bitrateIndex !== 0xf && sampleRateIndex !== 0x3) {
        const mode = (bytes[offset + 3] >> 6) & 0x3;
        return mode === 3 ? 1 : 2;
      }
    }
    offset += 1;
  }
  return null;
}

function parseAdtsChannels(bytes: Uint8Array): number | null {
  if (!looksLikeAdts(bytes) || bytes.length < 4) return null;
  const channels = ((bytes[2] & 0x1) << 2) | ((bytes[3] >> 6) & 0x3);
  return usableChannels(channels);
}

function parseOggChannels(bytes: Uint8Array): number | null {
  if (bytes.length < 16 || ascii(bytes, 0, 4) !== 'OggS') return null;
  for (let i = 0; i + 16 <= bytes.length; i++) {
    if (ascii(bytes, i, 6) === 'vorbis' && i >= 1 && bytes[i - 1] === 1) {
      return usableChannels(bytes[i + 10]);
    }
    if (ascii(bytes, i, 8) === 'OpusHead') {
      return usableChannels(bytes[i + 9]);
    }
  }
  return null;
}

function walkMp4Channels(bytes: Uint8Array, start: number, end: number): number | null {
  let offset = start;
  while (offset + 8 <= end) {
    let size = u32be(bytes, offset);
    const type = ascii(bytes, offset + 4, 4);
    const header = 8;
    if (size === 1 && offset + 16 <= end) {
      // 64-bit sizes are rare in the probed header window; skip them.
      return null;
    }
    if (size === 0) size = end - offset;
    if (size < header || offset + size > end) break;
    if (type === 'moov' || type === 'trak' || type === 'mdia' || type === 'minf' || type === 'stbl') {
      const nested = walkMp4Channels(bytes, offset + header, offset + size);
      if (nested !== null) return nested;
    } else if (type === 'stsd' && offset + 16 <= offset + size) {
      let entry = offset + 16;
      while (entry + 36 <= offset + size) {
        const entrySize = u32be(bytes, entry);
        const entryType = ascii(bytes, entry + 4, 4);
        if (entrySize < 36 || entry + entrySize > offset + size) break;
        if (entryType === 'mp4a' || entryType === 'alac' || entryType === 'Opus' || entryType === 'fLaC') {
          return usableChannels(u16be(bytes, entry + 24));
        }
        entry += entrySize;
      }
    }
    offset += size;
  }
  return null;
}

function findFourCc(bytes: Uint8Array, fourCc: string): number {
  for (let i = 0; i + 4 <= bytes.length; i++) {
    if (ascii(bytes, i, 4) === fourCc) return i;
  }
  return -1;
}

/** Parse MP4/M4A channels from a header window, or from a trailer that contains `moov`. */
export function parseMp4Channels(bytes: Uint8Array): number | null {
  if (bytes.length < 8) return null;
  if (looksLikeMp4(bytes)) return walkMp4Channels(bytes, 0, bytes.length);
  const moovTypeAt = findFourCc(bytes, 'moov');
  if (moovTypeAt >= 4) return walkMp4Channels(bytes, moovTypeAt - 4, bytes.length);
  return null;
}

function parseWebmChannels(bytes: Uint8Array): number | null {
  if (!looksLikeWebm(bytes)) return null;
  // EBML Channels element id is 0x9F. This is a bounded scan of the header
  // window, not a full Matroska parser.
  for (let i = 0; i + 2 < bytes.length; i++) {
    if (bytes[i] !== 0x9f) continue;
    const sizeByte = bytes[i + 1];
    if ((sizeByte & 0x80) === 0) continue;
    const size = sizeByte & 0x7f;
    if (size < 1 || size > 2 || i + 2 + size > bytes.length) continue;
    let value = 0;
    for (let j = 0; j < size; j++) value = (value << 8) | bytes[i + 2 + j];
    const channels = usableChannels(value);
    if (channels !== null) return channels;
  }
  return null;
}

/** Parse a channel count from common audio container headers. */
export function parseAudioChannelCount(bytes: Uint8Array): number | null {
  switch (detectAudioContainer(bytes)) {
    case 'wav':
      return parseWavChannels(bytes);
    case 'ogg':
      return parseOggChannels(bytes);
    case 'mp4':
      return parseMp4Channels(bytes);
    case 'adts':
      return parseAdtsChannels(bytes);
    case 'mp3':
      return parseMp3Channels(bytes);
    case 'webm':
      return parseWebmChannels(bytes);
    default:
      return null;
  }
}

async function readSlice(file: Blob, start: number, end: number): Promise<Uint8Array> {
  const buffer = await file.slice(start, end).arrayBuffer();
  return new Uint8Array(buffer);
}

/**
 * Reads a small header/trailer window and returns the channel count, or null
 * when the container cannot be identified without a full decode.
 */
export async function probeAudioChannelCount(file: Blob): Promise<number | null> {
  const head = await readSlice(file, 0, Math.min(file.size, HEADER_PROBE_BYTES));
  const fromHead = parseAudioChannelCount(head);
  if (fromHead !== null) return fromHead;
  if (file.size > HEADER_PROBE_BYTES) {
    const tail = await readSlice(file, Math.max(0, file.size - HEADER_PROBE_BYTES), file.size);
    if (detectAudioContainer(head) === 'mp4') return parseMp4Channels(tail);
    return parseAudioChannelCount(tail);
  }
  return null;
}
