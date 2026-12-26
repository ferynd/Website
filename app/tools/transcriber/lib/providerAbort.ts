// Server-side abort/deadline helper for Transcriber API routes. Combines the
// incoming request abort (client cancel / disconnect) with a hard timeout so
// a hung provider call cannot run unbounded.
//
// Relative imports here deliberately — API routes and vitest both load this.

export const TRANSCRIBE_PROVIDER_TIMEOUT_MS = 10 * 60 * 1000;
export const GEMINI_UPLOAD_TIMEOUT_MS = 5 * 60 * 1000;
export const GEMINI_WINDOW_TIMEOUT_MS = 5 * 60 * 1000;
export const CLEANUP_PROVIDER_TIMEOUT_MS = 3 * 60 * 1000;

export function requestAbortSignal(requestSignal: AbortSignal, timeoutMs: number): AbortSignal {
  const timeout = AbortSignal.timeout(timeoutMs);
  if (typeof AbortSignal.any === 'function') return AbortSignal.any([requestSignal, timeout]);
  return requestSignal;
}

export function isAbortError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false;
  if (error instanceof DOMException && error.name === 'AbortError') return true;
  return error instanceof Error && (error.name === 'AbortError' || error.name === 'TimeoutError');
}
