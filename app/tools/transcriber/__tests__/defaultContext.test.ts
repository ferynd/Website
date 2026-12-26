import { describe, expect, it } from 'vitest';
import { DEFAULT_CONTEXT_NOTES, DEFAULT_SPEAKER_NAMES } from '../lib/constants';

describe('default run context', () => {
  it('is neutral and does not name people, gender, pace, or first speaker', () => {
    expect(DEFAULT_CONTEXT_NOTES).toBe('');
    expect(DEFAULT_CONTEXT_NOTES.toLowerCase()).not.toMatch(/kait|james|female|male|first person/);
  });

  it('does not bake default speaker names into the run context', () => {
    for (const name of DEFAULT_SPEAKER_NAMES) {
      expect(DEFAULT_CONTEXT_NOTES).not.toContain(name);
    }
  });
});
