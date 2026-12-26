// Structured TranscriptionAttemptError helpers. Provider-attempt catch paths
// read `classified.category`, so local refusals (memory/duration preflight)
// must use the same shape as provider failures.
//
// Relative imports here deliberately (see note at top of ./settings.ts).

import { classifyTranscriptionError } from './classifyError';
import type { TranscriptionAttemptError, TranscriptionProviderId } from './providers/types';

export function isTranscriptionAttemptError(error: unknown): error is TranscriptionAttemptError {
  if (!error || typeof error !== 'object') return false;
  const classified = (error as { classified?: unknown }).classified;
  return Boolean(classified && typeof classified === 'object' && 'category' in classified);
}

/** Memory/duration preflight refusal, shaped like any other provider failure. */
export function buildMemoryRefusalAttemptError(
  reason: string,
  provider: TranscriptionProviderId,
  model: string,
): TranscriptionAttemptError {
  return {
    classified: {
      category: 'unknown',
      likelyCause: reason,
      recommendedAction: 'Split the recording into shorter parts, then transcribe each part.',
      retryProviders: [],
      suggestsConversion: false,
    },
    httpStatus: null,
    upstreamBody: reason,
    provider,
    model,
  };
}

/**
 * Coerces a thrown value into a TranscriptionAttemptError so the provider
 * catch can always read `classified.category`. Ordinary Errors keep their
 * message as the likely cause instead of being reclassified as a network miss.
 */
export function normalizeAttemptError(
  error: unknown,
  provider: TranscriptionProviderId,
  model: string,
): TranscriptionAttemptError {
  if (isTranscriptionAttemptError(error)) return error;
  const body = error instanceof Error ? error.message : 'Transcription failed.';
  if (error instanceof Error) {
    return {
      classified: {
        category: 'unknown',
        likelyCause: body,
        recommendedAction: 'Retry this provider, or try a different one.',
        retryProviders: [provider],
        suggestsConversion: false,
      },
      httpStatus: null,
      upstreamBody: body,
      provider,
      model,
    };
  }
  return {
    classified: classifyTranscriptionError({
      httpStatus: null,
      bodyText: body,
      provider,
      stage: 'transcribe',
    }),
    httpStatus: null,
    upstreamBody: body,
    provider,
    model,
  };
}
