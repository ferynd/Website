import { describe, expect, it } from 'vitest';
import {
  abortSignalWithTimeout,
  buildCancelledAttemptError,
  isRunCancelled,
  RUN_CANCELLED_MESSAGE,
  RunCancelledError,
  throwIfAborted,
} from '../lib/runCancellation';

describe('run cancellation helpers', () => {
  it('recognizes abort and cancelled errors', () => {
    expect(isRunCancelled(new RunCancelledError())).toBe(true);
    expect(isRunCancelled(new DOMException('aborted', 'AbortError'))).toBe(true);
    expect(isRunCancelled(new Error('network'))).toBe(false);
  });

  it('throws when the signal is already aborted', () => {
    const controller = new AbortController();
    controller.abort();
    expect(() => throwIfAborted(controller.signal)).toThrow(RunCancelledError);
  });

  it('builds a classified cancelled attempt error that keeps retry available', () => {
    const error = buildCancelledAttemptError('openai-diarized', 'gpt-4o-transcribe-diarize');
    expect(error.classified.category).toBe('cancelled');
    expect(error.classified.likelyCause).toBe(RUN_CANCELLED_MESSAGE);
    expect(error.classified.retryProviders).toEqual(['openai-diarized']);
  });

  it('combines a caller signal with a timeout', () => {
    const controller = new AbortController();
    const combined = abortSignalWithTimeout(controller.signal, 60_000);
    expect(combined.aborted).toBe(false);
    controller.abort();
    expect(combined.aborted).toBe(true);
  });
});
