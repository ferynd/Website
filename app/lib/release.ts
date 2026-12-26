const SHA_PATTERN = /^[0-9a-f]{7,40}$/i;

export const RELEASE_HEADER = 'x-release-sha';
export const UNKNOWN_RELEASE = 'unknown';

function firstKnownSha(candidates: Array<string | undefined>): string {
  for (const candidate of candidates) {
    if (typeof candidate === 'string' && SHA_PATTERN.test(candidate.trim())) {
      return candidate.trim().toLowerCase();
    }
  }
  return UNKNOWN_RELEASE;
}

/**
 * Public release identifier. Never returns env values other than a hex SHA.
 * Default reads use static `process.env.*` names so Next.js can inline the
 * build-time RELEASE_SHA / NEXT_PUBLIC_RELEASE_SHA values.
 */
export function currentReleaseSha(env?: Record<string, string | undefined>): string {
  if (env) {
    return firstKnownSha([env.RELEASE_SHA, env.NEXT_PUBLIC_RELEASE_SHA, env.WORKERS_CI_COMMIT_SHA]);
  }
  return firstKnownSha([
    process.env.RELEASE_SHA,
    process.env.NEXT_PUBLIC_RELEASE_SHA,
    process.env.WORKERS_CI_COMMIT_SHA,
  ]);
}

export function isKnownReleaseSha(value: string): boolean {
  return SHA_PATTERN.test(value);
}
