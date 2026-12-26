'use client';

import { useEffect } from 'react';
import ReleaseErrorFallback from '@/components/ReleaseErrorFallback';
import { currentReleaseSha } from '@/app/lib/release';
import { logSafeEvent } from '@/app/lib/observability/safeLog';

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const release = currentReleaseSha();
  useEffect(() => {
    logSafeEvent({
      operation: 'app-router',
      stage: 'error-boundary',
      status: 'error',
      errorCategory: 'internal',
      releaseSha: release,
    });
  }, [release]);
  return <ReleaseErrorFallback release={release} onRetry={reset} />;
}
