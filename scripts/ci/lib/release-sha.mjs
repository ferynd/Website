import { execFileSync } from 'node:child_process';

const SHA_PATTERN = /^[0-9a-f]{7,40}$/;

/** @param {unknown} value */
export function normalizeSha(value) {
  if (typeof value !== 'string') return null;
  const sha = value.trim().toLowerCase();
  return SHA_PATTERN.test(sha) ? sha : null;
}

/**
 * Compare two commit SHAs when both are known. A shorter hex prefix matches
 * the same leading characters of a longer SHA.
 * @returns {boolean | null} true/false when both are known, otherwise null
 */
export function shasMatch(left, right) {
  const a = normalizeSha(left);
  const b = normalizeSha(right);
  if (!a || !b) return null;
  const length = Math.min(a.length, b.length);
  return a.slice(0, length) === b.slice(0, length);
}

function gitHeadSha() {
  try {
    return normalizeSha(execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }));
  } catch {
    return null;
  }
}

/**
 * Resolve the commit SHA for this build or smoke run.
 * Workers Builds injects WORKERS_CI_COMMIT_SHA at build time. Fallbacks cover
 * legacy Pages, GitHub Actions, an explicit RELEASE_SHA, then local git.
 * @param {NodeJS.ProcessEnv} [env]
 * @param {{ git?: boolean }} [options]
 */
export function resolveReleaseSha(env = process.env, { git = true } = {}) {
  const candidates = [
    env.WORKERS_CI_COMMIT_SHA,
    env.CF_PAGES_COMMIT_SHA,
    env.GITHUB_SHA,
    env.SMOKE_EXPECTED_SHA,
    env.RELEASE_SHA,
    env.NEXT_PUBLIC_RELEASE_SHA,
  ];
  for (const candidate of candidates) {
    const sha = normalizeSha(candidate);
    if (sha) return sha;
  }
  if (git) {
    const sha = gitHeadSha();
    if (sha) return sha;
  }
  return 'unknown';
}

/**
 * Expected commit for a deployed smoke comparison. Prefer an explicit smoke
 * override, then GitHub Actions, then the local checkout. Do not use a live
 * Worker SHA as the expected value.
 * @param {NodeJS.ProcessEnv} [env]
 */
export function resolveExpectedSmokeSha(env = process.env) {
  for (const candidate of [env.SMOKE_EXPECTED_SHA, env.GITHUB_SHA, env.WORKERS_CI_COMMIT_SHA]) {
    const sha = normalizeSha(candidate);
    if (sha) return sha;
  }
  return gitHeadSha();
}
