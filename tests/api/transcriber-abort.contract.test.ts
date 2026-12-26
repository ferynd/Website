import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { FAKE_KEYS, stubKeys } from './helpers';

vi.mock('../../app/lib/verifyFirebaseAuth', () => ({
  AuthError: class AuthError extends Error {},
  requireAdminUser: vi.fn(async () => ({
    email: 'admin@example.com',
    email_verified: true,
  })),
}));

function hangingFetch(signal?: AbortSignal): Promise<Response> {
  return new Promise((_, reject) => {
    if (signal?.aborted) {
      reject(new DOMException('aborted', 'AbortError'));
      return;
    }
    signal?.addEventListener('abort', () => reject(new DOMException('aborted', 'AbortError')));
  });
}

describe('Transcriber provider abort contract', () => {
  beforeEach(() => {
    vi.resetModules();
    stubKeys();
  });

  it('aborts an in-flight OpenAI transcription when the client request is cancelled', async () => {
    const seenSignals: AbortSignal[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
        if (init?.signal) seenSignals.push(init.signal);
        return hangingFetch(init?.signal ?? undefined);
      }),
    );

    const { POST } = await import('../../app/api/transcriber/transcribe/route');
    const form = new FormData();
    form.set('file', new File([new Uint8Array([1, 2, 3, 4])], 'clip.wav', { type: 'audio/wav' }));
    form.set('model', 'whisper-1');
    form.set('allowWhisperFallback', 'false');
    const controller = new AbortController();
    const request = new NextRequest('http://localhost/api/transcriber/transcribe', {
      method: 'POST',
      body: form,
      signal: controller.signal,
    });

    const pending = POST(request);
    await vi.waitFor(() => expect(seenSignals.length).toBeGreaterThan(0));
    controller.abort();
    const response = await pending;
    const body = await response.text();
    expect(response.status).toBe(499);
    expect(body).toMatch(/cancelled/i);
    expect(body).not.toContain(FAKE_KEYS.GPT_API_KEY);
    expect(seenSignals[0]?.aborted).toBe(true);
  });

  it('aborts an in-flight Gemini window call when the client request is cancelled', async () => {
    const seenSignals: AbortSignal[] = [];
    vi.stubGlobal(
      'fetch',
      vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
        if (init?.signal) seenSignals.push(init.signal);
        return hangingFetch(init?.signal ?? undefined);
      }),
    );

    const { POST } = await import('../../app/api/transcriber/gemini/window/route');
    const controller = new AbortController();
    const request = new NextRequest('http://localhost/api/transcriber/gemini/window', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        fileUri: 'https://generativelanguage.googleapis.com/v1beta/files/abc',
        mimeType: 'audio/wav',
        windowStart: 0,
        windowEnd: 5,
        isFullFile: true,
        speakerNames: ['Speaker A'],
        model: 'gemini-2.5-flash',
      }),
      signal: controller.signal,
    });

    const pending = POST(request);
    await vi.waitFor(() => expect(seenSignals.length).toBeGreaterThan(0));
    controller.abort();
    const response = await pending;
    const body = await response.text();
    expect(response.status).toBe(499);
    expect(body).toMatch(/cancelled/i);
    expect(body).not.toContain(FAKE_KEYS.GEMINI_API_KEY);
  });
});
