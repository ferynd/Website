import { beforeEach, describe, expect, it, vi } from 'vitest';
import { FAKE_KEYS, installFetchGuard, stubKeys } from './helpers';

describe('GET /api/ready', () => {
  beforeEach(() => {
    vi.resetModules();
    stubKeys();
    vi.stubEnv('RELEASE_SHA', 'abcdef1234567890abcdef1234567890abcdef12');
    vi.stubEnv('NEXT_PUBLIC_RELEASE_SHA', 'abcdef1234567890abcdef1234567890abcdef12');
  });

  it('reports readiness and the release id without secrets or env values', async () => {
    const calls = installFetchGuard();
    const { GET } = await import('../../app/api/ready/route');
    const response = await GET();
    const text = await response.text();
    const body = JSON.parse(text) as Record<string, unknown>;
    expect(response.status).toBe(200);
    expect(Object.keys(body).sort()).toEqual(['ready', 'release']);
    expect(body).toEqual({ ready: true, release: 'abcdef1234567890abcdef1234567890abcdef12' });
    expect(response.headers.get('x-release-sha')).toBe('abcdef1234567890abcdef1234567890abcdef12');
    expect(response.headers.get('cache-control')).toBe('no-store');
    for (const key of Object.values(FAKE_KEYS)) expect(text).not.toContain(key);
    expect(text).not.toMatch(/GEMINI_API_KEY|GPT_API_KEY|TMDB_|password|secret/i);
    expect(calls).toEqual([]);
  });
});
