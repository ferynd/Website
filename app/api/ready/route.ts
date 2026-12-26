import { NextResponse } from 'next/server';
import { currentReleaseSha, RELEASE_HEADER } from '@/app/lib/release';
import { logSafeEvent } from '@/app/lib/observability/safeLog';

export const dynamic = 'force-dynamic';

const ALLOWED_KEYS = ['ready', 'release'] as const;

function readinessPayload(release = currentReleaseSha()) {
  return { ready: true as const, release };
}

export async function GET() {
  const started = Date.now();
  const payload = readinessPayload();
  const keys = Object.keys(payload);
  if (keys.length !== ALLOWED_KEYS.length || ALLOWED_KEYS.some((key, index) => keys[index] !== key)) {
    logSafeEvent({
      operation: 'readiness',
      stage: 'probe',
      status: 'error',
      durationMs: Date.now() - started,
      errorCategory: 'internal',
    });
    return NextResponse.json({ ready: false, release: 'unknown' }, { status: 500 });
  }
  logSafeEvent({
    operation: 'readiness',
    stage: 'probe',
    status: 'ok',
    durationMs: Date.now() - started,
  });
  return NextResponse.json(payload, {
    status: 200,
    headers: {
      'Cache-Control': 'no-store',
      [RELEASE_HEADER]: payload.release,
    },
  });
}
