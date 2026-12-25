'use client';

import Link from 'next/link';
import { releaseErrorCopy } from '@/app/lib/releaseErrorCopy';

type ReleaseErrorFallbackProps = {
  release: string;
  onRetry?: () => void;
};

export default function ReleaseErrorFallback({ release, onRetry }: ReleaseErrorFallbackProps) {
  const copy = releaseErrorCopy(release);
  return (
    <main className="container-tight flex min-h-dvh flex-col items-start justify-center gap-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">{copy.title}</h1>
      <p className="max-w-xl text-text-2">{copy.body}</p>
      <p className="font-mono text-sm text-text-3">{copy.releaseLabel}</p>
      <div className="flex flex-wrap gap-3">
        {onRetry ? (
          <button
            type="button"
            onClick={onRetry}
            className="rounded-xl3 bg-accent px-6 py-3 font-medium text-black transition-all duration-200 ease-in-out hover:brightness-110 focus-ring"
          >
            {copy.retryLabel}
          </button>
        ) : null}
        <Link
          href="/"
          className="rounded-xl3 border border-border px-6 py-3 text-text-2 transition-all duration-200 ease-in-out hover:border-accent hover:text-text focus-ring"
        >
          {copy.homeLabel}
        </Link>
      </div>
    </main>
  );
}
