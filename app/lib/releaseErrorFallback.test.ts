import { describe, expect, it } from 'vitest';
import { releaseErrorCopy } from './releaseErrorCopy';

describe('release error copy', () => {
  it('shows a hex release id and recovery labels', () => {
    expect(releaseErrorCopy('abcdef1')).toEqual({
      title: 'Something went wrong',
      body: 'This page could not be shown. You can try again or return home.',
      releaseLabel: 'Release abcdef1',
      retryLabel: 'Try again',
      homeLabel: 'Return home',
      release: 'abcdef1',
    });
  });
  it('never echoes a non-SHA release value that could contain secrets or user content', () => {
    expect(releaseErrorCopy('AIzaFAKE_secret_value').release).toBe('unknown');
    expect(releaseErrorCopy('transcript text').releaseLabel).toBe('Release unknown');
  });
});
