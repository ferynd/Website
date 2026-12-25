export function releaseErrorCopy(release: string) {
  const safeRelease = /^[0-9a-f]{7,40}$/i.test(release) || release === 'unknown' ? release : 'unknown';
  return {
    title: 'Something went wrong',
    body: 'This page could not be shown. You can try again or return home.',
    releaseLabel: `Release ${safeRelease}`,
    retryLabel: 'Try again',
    homeLabel: 'Return home',
    release: safeRelease,
  };
}
