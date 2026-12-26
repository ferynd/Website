import { describe, expect, it } from 'vitest';
import {
  buildMemoryRefusalAttemptError,
  isTranscriptionAttemptError,
  normalizeAttemptError,
} from '../lib/attemptError';

describe('transcription attempt errors', () => {
  it('wraps a memory refusal so the provider catch can read classified.category', () => {
    const reason =
      'Decoding this recording is estimated to need about 900 MB, over the 768 MB browser-memory budget. Split the file or use a shorter recording.';
    const error = buildMemoryRefusalAttemptError(reason, 'openai-diarized', 'gpt-4o-transcribe-diarize');
    expect(isTranscriptionAttemptError(error)).toBe(true);
    expect(error.classified.category).toBe('unknown');
    expect(error.classified.likelyCause).toBe(reason);
    expect(error.classified.recommendedAction).toMatch(/Split the recording/);
    expect(error.upstreamBody).toBe(reason);
  });

  it('normalizes an ordinary Error instead of throwing on a missing classified field', () => {
    const normalized = normalizeAttemptError(
      new Error('This recording is 200 minutes, over the 3-hour decoded-memory limit. Split it into shorter parts before transcribing.'),
      'gemini',
      'gemini-2.5-flash',
    );
    expect(normalized.classified.category).toBe('unknown');
    expect(normalized.classified.likelyCause).toMatch(/decoded-memory limit/);
    expect(normalized.provider).toBe('gemini');
  });

  it('leaves an already classified attempt error unchanged', () => {
    const original = buildMemoryRefusalAttemptError('too large to decode', 'openai-whisper', 'whisper-1');
    expect(normalizeAttemptError(original, 'openai-whisper', 'whisper-1')).toBe(original);
  });
});
