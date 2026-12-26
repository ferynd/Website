import { describe, expect, it } from 'vitest';
import { parseAudioChannelCount, probeAudioChannelCount } from '../lib/audioChannels';

function wavHeader(channels: number): Uint8Array {
  const bytes = new Uint8Array(44);
  bytes.set([0x52, 0x49, 0x46, 0x46], 0); // RIFF
  bytes.set([0x57, 0x41, 0x56, 0x45], 8); // WAVE
  bytes.set([0x66, 0x6d, 0x74, 0x20], 12); // fmt
  bytes[16] = 16;
  bytes[20] = 1;
  bytes[22] = channels;
  bytes[23] = 0;
  return bytes;
}

function mp3Frame(mono: boolean): Uint8Array {
  const bytes = new Uint8Array(4);
  bytes[0] = 0xff;
  bytes[1] = 0xfb;
  bytes[2] = 0x90;
  bytes[3] = mono ? 0xc0 : 0x00;
  return bytes;
}

function oggOpus(channels: number): Uint8Array {
  const bytes = new Uint8Array(32);
  bytes.set([0x4f, 0x67, 0x67, 0x53], 0); // OggS
  bytes.set([0x4f, 0x70, 0x75, 0x73, 0x48, 0x65, 0x61, 0x64], 8); // OpusHead
  bytes[17] = channels;
  return bytes;
}

describe('audio channel header probe', () => {
  it('reads mono and stereo WAV channel counts', () => {
    expect(parseAudioChannelCount(wavHeader(1))).toBe(1);
    expect(parseAudioChannelCount(wavHeader(2))).toBe(2);
  });

  it('reads MP3 channel mode from the first frame header', () => {
    expect(parseAudioChannelCount(mp3Frame(true))).toBe(1);
    expect(parseAudioChannelCount(mp3Frame(false))).toBe(2);
  });

  it('reads Opus channel count from an Ogg identification header', () => {
    expect(parseAudioChannelCount(oggOpus(1))).toBe(1);
    expect(parseAudioChannelCount(oggOpus(2))).toBe(2);
  });

  it('returns null when the container cannot be identified', () => {
    expect(parseAudioChannelCount(new Uint8Array([0, 1, 2, 3, 4, 5, 6, 7]))).toBeNull();
  });

  it('does not treat M4A payload bytes as an MP3 frame header', () => {
    const bytes = m4aHeadWithMp3LikePayload();
    expect(parseAudioChannelCount(bytes)).toBeNull();
  });

  it('reads MP4 channels from a trailer moov after the head window misses it', async () => {
    const file = m4aWithMoovAtEnd(2);
    expect(file.size).toBeGreaterThan(512 * 1024);
    await expect(probeAudioChannelCount(file)).resolves.toBe(2);
  });
});

function concatBytes(parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function u32beBytes(value: number): Uint8Array {
  return new Uint8Array([(value >>> 24) & 0xff, (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff]);
}

function mp4Box(type: string, payload: Uint8Array): Uint8Array {
  return concatBytes([u32beBytes(8 + payload.length), new TextEncoder().encode(type), payload]);
}

function mp4aSampleEntry(channels: number): Uint8Array {
  const payload = new Uint8Array(28);
  payload[6] = 0;
  payload[7] = 1;
  payload[16] = (channels >> 8) & 0xff;
  payload[17] = channels & 0xff;
  payload[18] = 0;
  payload[19] = 16;
  return mp4Box('mp4a', payload);
}

function mp4Moov(channels: number): Uint8Array {
  const stsdPayload = concatBytes([new Uint8Array(8), mp4aSampleEntry(channels)]);
  stsdPayload[7] = 1;
  const stsd = mp4Box('stsd', stsdPayload);
  const stbl = mp4Box('stbl', stsd);
  const minf = mp4Box('minf', stbl);
  const mdia = mp4Box('mdia', minf);
  const trak = mp4Box('trak', mdia);
  return mp4Box('moov', trak);
}

function m4aHeadWithMp3LikePayload(): Uint8Array {
  const ftyp = mp4Box('ftyp', new TextEncoder().encode('M4A '));
  const mdat = mp4Box('mdat', new Uint8Array([0xff, 0xe0, 0x00, 0xc0, 0x11, 0x22, 0x33, 0x44]));
  return concatBytes([ftyp, mdat]);
}

function m4aWithMoovAtEnd(channels: number): Blob {
  const ftyp = mp4Box('ftyp', new TextEncoder().encode('M4A '));
  const payload = new Uint8Array(512 * 1024);
  payload.set([0xff, 0xe0, 0x00, 0xc0], 0);
  const mdat = mp4Box('mdat', payload);
  return new Blob([concatBytes([ftyp, mdat, mp4Moov(channels)])], { type: 'audio/mp4' });
}
