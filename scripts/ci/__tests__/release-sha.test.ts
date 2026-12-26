import { describe, expect, it } from 'vitest';
import {
  normalizeSha,
  resolveExpectedSmokeSha,
  resolveReleaseSha,
  shasMatch,
} from '../lib/release-sha.mjs';

describe('release SHA helpers', () => {
  it('normalizes hex SHAs and rejects other strings', () => {
    expect(normalizeSha('A1B2C3D')).toBe('a1b2c3d');
    expect(normalizeSha('not-a-sha')).toBeNull();
    expect(normalizeSha('abc')).toBeNull();
  });
  it('matches equal SHAs and compatible prefixes', () => {
    expect(shasMatch('abcdef1', 'abcdef1')).toBe(true);
    expect(shasMatch('abcdef1', 'abcdef1222')).toBe(true);
    expect(shasMatch('abcdef1', 'fffffff')).toBe(false);
    expect(shasMatch('unknown', 'abcdef1')).toBeNull();
  });
  it('prefers the Workers Builds commit SHA over later fallbacks', () => {
    expect(resolveReleaseSha({
      WORKERS_CI_COMMIT_SHA: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
      GITHUB_SHA: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',
    }, { git: false })).toBe('aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa');
  });
  it('returns unknown when no SHA source is available', () => {
    expect(resolveReleaseSha({}, { git: false })).toBe('unknown');
  });
  it('reads the expected smoke SHA from SMOKE_EXPECTED_SHA or GITHUB_SHA', () => {
    expect(resolveExpectedSmokeSha({ SMOKE_EXPECTED_SHA: 'abcdef1' })).toBe('abcdef1');
    expect(resolveExpectedSmokeSha({ GITHUB_SHA: 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb' }))
      .toBe('bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb');
  });
});
