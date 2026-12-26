import { describe, expect, it } from 'vitest';
import { currentReleaseSha, isKnownReleaseSha, UNKNOWN_RELEASE } from './release';

describe('currentReleaseSha', () => {
  it('returns a lowercase hex SHA from RELEASE_SHA', () => {
    expect(currentReleaseSha({ RELEASE_SHA: 'A1B2C3D4E5F60718293A4B5C6D7E8F9012345678' }))
      .toBe('a1b2c3d4e5f60718293a4b5c6d7e8f9012345678');
  });
  it('falls back to NEXT_PUBLIC_RELEASE_SHA and ignores non-SHA values', () => {
    expect(currentReleaseSha({
      RELEASE_SHA: 'not-a-sha',
      NEXT_PUBLIC_RELEASE_SHA: 'abcdef1',
      GEMINI_API_KEY: 'AIzaFAKE_should_never_surface',
    })).toBe('abcdef1');
  });
  it('returns unknown when no SHA is present', () => {
    expect(currentReleaseSha({ GEMINI_API_KEY: 'secret' })).toBe(UNKNOWN_RELEASE);
    expect(currentReleaseSha()).toBe(UNKNOWN_RELEASE);
    expect(isKnownReleaseSha('unknown')).toBe(false);
    expect(isKnownReleaseSha('abcdef1')).toBe(true);
  });
});
