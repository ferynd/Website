// Shared cancellation helpers for the Transcriber pipeline. A cancelled run
// must stop scheduling new provider work, abort in-flight requests, and keep
// completed chunk/window caches so Resume can reuse safe progress.
//
// Relative imports here deliberately (see note at top of ./settings.ts).

import type { TranscriptionAttemptError, TranscriptionProviderId } from './providers/types';

export const RUN_CANCELLED_MESSAGE = 'This transcription run was cancelled.';

export class RunCancelledError extends Error {
  readonly cancelled = true;

  constructor(message = RUN_CANCELLED_MESSAGE) {
    super(message);
    this.name = 'RunCancelledError';
  }
}

export function isRunCancelled(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  if (error instanceof RunCancelledError) return true;
  if ('cancelled' in error && (error as { cancelled?: unknown }).cancelled === true) return true;
  if (error instanceof DOMException && error.name === 'AbortError') return true;
  if (error instanceof Error && (error.name === 'AbortError' || error.message === RUN_CANCELLED_MESSAGE)) return true;
  return false;
}

export function throwIfAborted(signal?: AbortSignal): void {
  if (signal?.aborted) throw new RunCancelledError();
}

export function buildCancelledAttemptError(
  provider: TranscriptionProviderId,
  model: string,
): TranscriptionAttemptError {
  return {
    classified: {
      category: 'cancelled',
      likelyCause: RUN_CANCELLED_MESSAGE,
      recommendedAction: 'Resume to reuse any chunks that already finished, or start a new run.',
      retryProviders: [provider],
      suggestsConversion: false,
    },
    httpStatus: null,
    upstreamBody: RUN_CANCELLED_MESSAGE,
    provider,
    model,
  };
}

/**
 * Standalone tagging (and a new transcription run) must not reuse a controller
 * that Cancel already aborted. Callers replace `abortRef` with the returned
 * controller before issuing classify/transcribe requests.
 */
export function replaceAbortController(): AbortController {
  return new AbortController();
}

/** Combines caller abort with a deadline. Falls back to the caller signal when AbortSignal.any is unavailable. */
export function abortSignalWithTimeout(signal: AbortSignal | undefined, timeoutMs: number): AbortSignal {
  const timeout = AbortSignal.timeout(timeoutMs);
  if (!signal) return timeout;
  if (typeof AbortSignal.any === 'function') return AbortSignal.any([signal, timeout]);
  return signal;
}
