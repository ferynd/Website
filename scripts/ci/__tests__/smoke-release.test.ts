import { describe, expect, it } from 'vitest';
import {
  evaluateShaCheck,
  liveReleaseSha,
  readinessRevealsSecrets,
  routeFailureRate,
} from '../lib/smoke-release.mjs';

describe('deploy smoke release checks', () => {
  it('reads the live SHA from readiness JSON or the release header', () => {
    expect(liveReleaseSha({ body: '{"ready":true,"release":"abcdef1"}', headers: new Headers() })).toBe('abcdef1');
    expect(liveReleaseSha({
      body: '{"ready":true,"release":"unknown"}',
      headers: new Headers({ 'x-release-sha': 'abcdef1222' }),
    })).toBe('abcdef1222');
  });
  it('skips SHA comparison when the live or expected SHA cannot be known', () => {
    expect(evaluateShaCheck({ liveSha: null, expectedSha: 'abcdef1', endpointPresent: false }).result).toBe('skip');
    expect(evaluateShaCheck({ liveSha: 'unknown', expectedSha: 'abcdef1', endpointPresent: true }).result).toBe('skip');
    expect(evaluateShaCheck({ liveSha: 'abcdef1', expectedSha: null, endpointPresent: true }).result).toBe('skip');
  });
  it('fails when both SHAs are known and differ', () => {
    expect(evaluateShaCheck({ liveSha: 'abcdef1', expectedSha: 'fffffff', endpointPresent: true }).result).toBe('fail');
    expect(evaluateShaCheck({ liveSha: 'abcdef1', expectedSha: 'abcdef1222', endpointPresent: true }).result).toBe('pass');
  });
  it('rejects readiness payloads that include secrets or extra fields', () => {
    expect(readinessRevealsSecrets({ ready: true, release: 'abcdef1' }, '{"ready":true,"release":"abcdef1"}')).toBe(false);
    expect(readinessRevealsSecrets({ ready: true, release: 'abcdef1', GEMINI_API_KEY: 'x' })).toBe(true);
    expect(readinessRevealsSecrets(null, 'not-json')).toBe(true);
  });
  it('alerts when any smoked route fails', () => {
    expect(routeFailureRate(0, 12)).toEqual({ failed: 0, total: 12, rate: 0, alert: false });
    expect(routeFailureRate(1, 12).alert).toBe(true);
  });
});
