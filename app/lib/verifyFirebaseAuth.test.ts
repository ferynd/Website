import { createSign, generateKeyPairSync } from 'node:crypto';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ADMIN_EMAIL, firebaseConfig } from '@/app/tools/trip-cost/firebaseConfig';

const JWKS_URL = 'https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com';
const ISSUER = `https://securetoken.google.com/${firebaseConfig.projectId}`;

const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const publicJwk = publicKey.export({ format: 'jwk' });
const KID = 'unit-test-firebase-key';

function encode(value: unknown): string {
  return Buffer.from(JSON.stringify(value)).toString('base64url');
}

function signJwt(payload: Record<string, unknown>, header: Record<string, unknown> = { alg: 'RS256', kid: KID }): string {
  const headerB64 = encode(header);
  const payloadB64 = encode(payload);
  const signer = createSign('RSA-SHA256');
  signer.update(`${headerB64}.${payloadB64}`);
  return `${headerB64}.${payloadB64}.${signer.sign(privateKey).toString('base64url')}`;
}

function validPayload(overrides: Record<string, unknown> = {}) {
  const now = Math.floor(Date.now() / 1000);
  return {
    sub: 'synthetic-unit-user',
    aud: firebaseConfig.projectId,
    iss: ISSUER,
    exp: now + 3600,
    iat: now,
    email: ADMIN_EMAIL,
    email_verified: true,
    ...overrides,
  };
}

function stubJwks(keys: unknown[] = [{ ...publicJwk, kid: KID, alg: 'RS256', use: 'sig' }], ok = true) {
  vi.stubGlobal('fetch', vi.fn(async (input: string | URL | Request) => {
    const url = input instanceof Request ? input.url : String(input);
    if (url !== JWKS_URL) throw new Error(`unexpected fetch ${url}`);
    if (!ok) return new Response('nope', { status: 503 });
    return Response.json({ keys });
  }));
}

async function loadVerifier() {
  return import('./verifyFirebaseAuth');
}

beforeEach(() => {
  vi.resetModules();
  stubJwks();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('verifyFirebaseIdToken', () => {
  it('accepts a well-formed RS256 token signed by the published JWKS', async () => {
    const { verifyFirebaseIdToken } = await loadVerifier();
    await expect(verifyFirebaseIdToken(signJwt(validPayload()))).resolves.toMatchObject({
      sub: 'synthetic-unit-user',
      email: ADMIN_EMAIL,
    });
  });

  it('rejects malformed, unsigned, expired, future, wrong-audience, and wrong-issuer tokens', async () => {
    const { verifyFirebaseIdToken } = await loadVerifier();
    const now = Math.floor(Date.now() / 1000);
    await expect(verifyFirebaseIdToken('not-a-jwt')).resolves.toBeNull();
    await expect(verifyFirebaseIdToken('a.b')).resolves.toBeNull();
    await expect(verifyFirebaseIdToken(`${encode({ alg: 'none', kid: KID })}.${encode(validPayload())}.sig`)).resolves.toBeNull();
    await expect(verifyFirebaseIdToken(signJwt(validPayload(), { alg: 'RS256' }))).resolves.toBeNull();
    await expect(verifyFirebaseIdToken(signJwt(validPayload({ exp: now - 10 })))).resolves.toBeNull();
    await expect(verifyFirebaseIdToken(signJwt(validPayload({ iat: now + 120 })))).resolves.toBeNull();
    await expect(verifyFirebaseIdToken(signJwt(validPayload({ iss: 'https://securetoken.google.com/other-project' })))).resolves.toBeNull();
    await expect(verifyFirebaseIdToken(signJwt(validPayload({ aud: 'other-project' })))).resolves.toBeNull();
    await expect(verifyFirebaseIdToken(signJwt(validPayload({ sub: '' })))).resolves.toBeNull();
    await expect(verifyFirebaseIdToken(`${encode({ alg: 'RS256', kid: KID })}.%%% .sig`)).resolves.toBeNull();
  });

  it('rejects unknown signing keys, JWKS fetch failures, and bad signatures', async () => {
    const { verifyFirebaseIdToken } = await loadVerifier();
    stubJwks([{ ...publicJwk, kid: 'other-key' }]);
    await expect(verifyFirebaseIdToken(signJwt(validPayload()))).resolves.toBeNull();

    vi.resetModules();
    stubJwks([], false);
    const failed = await loadVerifier();
    await expect(failed.verifyFirebaseIdToken(signJwt(validPayload()))).resolves.toBeNull();

    vi.resetModules();
    stubJwks();
    const again = await loadVerifier();
    const token = signJwt(validPayload());
    const [header, payload] = token.split('.');
    await expect(again.verifyFirebaseIdToken(`${header}.${payload}.${Buffer.from('bad-signature').toString('base64url')}`)).resolves.toBeNull();
  });

  it('reuses a cached JWKS within the TTL', async () => {
    const { verifyFirebaseIdToken } = await loadVerifier();
    await verifyFirebaseIdToken(signJwt(validPayload()));
    await verifyFirebaseIdToken(signJwt(validPayload({ sub: 'second-user' })));
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('returns null when key import or signature verification throws', async () => {
    const { verifyFirebaseIdToken } = await loadVerifier();
    const importKey = vi.spyOn(crypto.subtle, 'importKey').mockRejectedValueOnce(new Error('bad jwk'));
    await expect(verifyFirebaseIdToken(signJwt(validPayload()))).resolves.toBeNull();
    importKey.mockRestore();

    vi.resetModules();
    stubJwks();
    const again = await loadVerifier();
    const verify = vi.spyOn(crypto.subtle, 'verify').mockRejectedValueOnce(new Error('verify failed'));
    await expect(again.verifyFirebaseIdToken(signJwt(validPayload()))).resolves.toBeNull();
    verify.mockRestore();
  });
});

describe('requireAdminUser', () => {
  it('returns the verified admin payload', async () => {
    const { requireAdminUser } = await loadVerifier();
    const request = new Request('https://example.test/api', {
      headers: { authorization: `Bearer ${signJwt(validPayload())}` },
    });
    await expect(requireAdminUser(request)).resolves.toMatchObject({ email: ADMIN_EMAIL, email_verified: true });
    await expect(requireAdminUser(new Request('https://example.test/api', {
      headers: { authorization: `Bearer ${signJwt(validPayload({ email: ADMIN_EMAIL.toUpperCase() }))}` },
    }))).resolves.toMatchObject({ email_verified: true });
  });

  it('rejects a missing bearer token, a non-admin email, and an unverified admin email', async () => {
    const { requireAdminUser, AuthError } = await loadVerifier();
    await expect(requireAdminUser(new Request('https://example.test/api'))).rejects.toBeInstanceOf(AuthError);
    await expect(requireAdminUser(new Request('https://example.test/api', {
      headers: { authorization: `Bearer ${signJwt(validPayload({ email: 'member@example.com' }))}` },
    }))).rejects.toThrow(/restricted to the site owner/);
    await expect(requireAdminUser(new Request('https://example.test/api', {
      headers: { authorization: `Bearer ${signJwt(validPayload({ email_verified: false }))}` },
    }))).rejects.toThrow(/has not verified/);
    await expect(requireAdminUser(new Request('https://example.test/api', {
      headers: { authorization: 'Bearer not-a-jwt' },
    }))).rejects.toThrow(/Invalid or expired token/);
  });
});
