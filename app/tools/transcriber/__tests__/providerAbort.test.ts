import { describe, expect, it } from 'vitest';
import { isAbortError, requestAbortSignal } from '../lib/providerAbort';

describe('provider abort helper', () => {
  it('aborts when the request signal aborts', () => {
    const controller = new AbortController();
    const signal = requestAbortSignal(controller.signal, 60_000);
    expect(signal.aborted).toBe(false);
    controller.abort();
    expect(signal.aborted).toBe(true);
  });

  it('recognizes abort and timeout errors', () => {
    expect(isAbortError(new DOMException('aborted', 'AbortError'))).toBe(true);
    expect(isAbortError(new Error('network'))).toBe(false);
  });
});
