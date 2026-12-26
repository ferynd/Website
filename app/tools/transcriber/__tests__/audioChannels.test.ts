import { describe, expect, it } from 'vitest';
import { parseAudioChannelCount } from '../lib/audioChannels';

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
});
