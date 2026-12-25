'use client';

import { useEffect } from 'react';
import ReleaseErrorFallback from '@/components/ReleaseErrorFallback';
import { currentReleaseSha } from '@/app/lib/release';
import { logSafeEvent } from '@/app/lib/observability/safeLog';
import './globals.css';

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const release = currentReleaseSha();
  useEffect(() => {
    logSafeEvent({
      operation: 'app-router',
      stage: 'global-error-boundary',
      status: 'error',
      errorCategory: 'internal',
      releaseSha: release,
    });
  }, [release]);
  return (
    <html lang="en" data-theme="dark">
      <body className="min-h-dvh bg-bg text-text font-sans">
        <ReleaseErrorFallback release={release} onRetry={reset} />
      </body>
    </html>
  );
}
