// Probe an audio file's channel count from container headers so the
// decoded-memory preflight can count multichannel PCM before decode.
// A full Web Audio decode would already allocate those buffers.
//
// Relative imports here deliberately (see note at top of ./settings.ts).

const HEADER_PROBE_BYTES = 512 * 1024;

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

function parseMp3Channels(bytes: Uint8Array): number | null {
  let offset = skipId3(bytes);
  while (offset + 4 <= bytes.length) {
    if (bytes[offset] === 0xff && (bytes[offset + 1] & 0xe0) === 0xe0) {
      const mode = (bytes[offset + 3] >> 6) & 0x3;
      return mode === 3 ? 1 : 2;
    }
    offset += 1;
  }
  return null;
}

function parseAdtsChannels(bytes: Uint8Array): number | null {
  if (bytes.length < 4) return null;
  if (bytes[0] !== 0xff || (bytes[1] & 0xf6) !== 0xf0) return null;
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

function parseMp4Channels(bytes: Uint8Array): number | null {
  const walk = (start: number, end: number): number | null => {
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
        const nested = walk(offset + header, offset + size);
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
  };
  if (bytes.length < 8) return null;
  return walk(0, bytes.length);
}

function parseWebmChannels(bytes: Uint8Array): number | null {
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
  return (
    parseWavChannels(bytes) ??
    parseOggChannels(bytes) ??
    parseMp4Channels(bytes) ??
    parseAdtsChannels(bytes) ??
    parseMp3Channels(bytes) ??
    parseWebmChannels(bytes)
  );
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
    return parseAudioChannelCount(tail);
  }
  return null;
}
