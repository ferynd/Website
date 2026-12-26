import { describe, expect, it } from 'vitest';
import { parseAudioDurationSeconds, resolveAdmissionDuration } from '../lib/audioDuration';

function wavWithDuration(seconds: number, sampleRate = 8000): Uint8Array {
  const samples = sampleRate * seconds;
  const dataSize = samples * 2;
  const bytes = new Uint8Array(44 + dataSize);
  const view = new DataView(bytes.buffer);
  bytes.set(new TextEncoder().encode('RIFF'), 0);
  view.setUint32(4, 36 + dataSize, true);
  bytes.set(new TextEncoder().encode('WAVE'), 8);
  bytes.set(new TextEncoder().encode('fmt '), 12);
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  bytes.set(new TextEncoder().encode('data'), 36);
  view.setUint32(40, dataSize, true);
  return bytes;
}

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

function mp4WithMvhd(durationSec: number, timescale = 1000): Uint8Array {
  const mvhdPayload = new Uint8Array(100);
  mvhdPayload[12] = (timescale >>> 24) & 0xff;
  mvhdPayload[13] = (timescale >>> 16) & 0xff;
  mvhdPayload[14] = (timescale >>> 8) & 0xff;
  mvhdPayload[15] = timescale & 0xff;
  const duration = durationSec * timescale;
  mvhdPayload[16] = (duration >>> 24) & 0xff;
  mvhdPayload[17] = (duration >>> 16) & 0xff;
  mvhdPayload[18] = (duration >>> 8) & 0xff;
  mvhdPayload[19] = duration & 0xff;
  const ftyp = mp4Box('ftyp', new TextEncoder().encode('M4A '));
  return concatBytes([ftyp, mp4Box('moov', mp4Box('mvhd', mvhdPayload))]);
}

describe('metadata-only audio duration probe', () => {
  it('reads WAV duration from header sizes without decoding PCM', () => {
    expect(parseAudioDurationSeconds(wavWithDuration(2))).toBe(2);
  });

  it('reads MP4 duration from mvhd without decoding PCM', () => {
    expect(parseAudioDurationSeconds(mp4WithMvhd(5))).toBe(5);
  });

  it('returns null for an M4A whose moov box is outside the probed window', () => {
    const ftyp = mp4Box('ftyp', new TextEncoder().encode('M4A '));
    const mdat = mp4Box('mdat', new Uint8Array([0xff, 0xe0, 0x00, 0xc0]));
    expect(parseAudioDurationSeconds(concatBytes([ftyp, mdat]))).toBeNull();
  });

  it('never substitutes a decoded duration when metadata is missing', () => {
    expect(resolveAdmissionDuration(null, null)).toBeNull();
    expect(resolveAdmissionDuration(Number.POSITIVE_INFINITY, null)).toBeNull();
    expect(resolveAdmissionDuration(null, 12.5)).toBe(12.5);
    expect(resolveAdmissionDuration(8, 12.5)).toBe(8);
  });
});
