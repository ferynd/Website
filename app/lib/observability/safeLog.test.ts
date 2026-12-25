import { afterEach, describe, expect, it, vi } from 'vitest';
import { buildSafeEvent, logSafeEvent } from './safeLog';

describe('safe observability logger', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });
  it('builds only taxonomy fields', () => {
    expect(buildSafeEvent({
      operation: 'readiness',
      stage: 'probe',
      status: 'ok',
      durationMs: 12,
      releaseSha: 'abcdef1',
    })).toEqual({
      operation: 'readiness',
      stage: 'probe',
      status: 'ok',
      durationBucket: '<50ms',
      releaseSha: 'abcdef1',
    });
  });
  it('drops invalid events instead of logging raw input', () => {
    const info = vi.spyOn(console, 'info').mockImplementation(() => {});
    expect(logSafeEvent({
      operation: 'Not Valid',
      stage: 'probe',
      status: 'ok',
      releaseSha: 'abcdef1',
    })).toBeNull();
    expect(info).not.toHaveBeenCalled();
  });
});
