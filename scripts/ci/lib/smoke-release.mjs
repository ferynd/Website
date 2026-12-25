import { normalizeSha, shasMatch } from './release-sha.mjs';

const SECRET_PATTERN = /GEMINI_API_KEY|GPT_API_KEY|TMDB_|AIza|sk-|password|secret|api[_-]?key/i;

export function parseReadinessBody(body) {
  try {
    const parsed = JSON.parse(body);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function readinessRevealsSecrets(body, text = '') {
  const parsed = typeof body === 'object' && body ? body : parseReadinessBody(String(body ?? text));
  const serialized = typeof text === 'string' && text ? text : JSON.stringify(parsed ?? {});
  if (SECRET_PATTERN.test(serialized)) return true;
  if (!parsed) return true;
  const keys = Object.keys(parsed);
  return keys.some((key) => key !== 'ready' && key !== 'release');
}

export function liveReleaseSha({ body, headers }) {
  const parsed = parseReadinessBody(body);
  const fromBody = normalizeSha(parsed?.release);
  if (fromBody) return fromBody;
  const header = headers?.get?.('x-release-sha') ?? headers?.['x-release-sha'];
  return normalizeSha(header);
}

/**
 * SHA comparison for deploy smoke.
 * Skip (do not fail) when the live SHA or expected SHA cannot be known.
 */
export function evaluateShaCheck({ liveSha, expectedSha, endpointPresent }) {
  if (!endpointPresent) {
    return { result: 'skip', reason: 'live release SHA is not surfaced on this deployment' };
  }
  const live = normalizeSha(liveSha);
  const expected = normalizeSha(expectedSha);
  if (!live) return { result: 'skip', reason: 'live release SHA is unknown' };
  if (!expected) return { result: 'skip', reason: 'expected commit SHA is unknown' };
  if (shasMatch(live, expected)) return { result: 'pass', reason: 'live release SHA matches expected commit' };
  return { result: 'fail', reason: 'live release SHA does not match expected commit' };
}

export function routeFailureRate(failed, total) {
  if (!Number.isFinite(failed) || !Number.isFinite(total) || total <= 0) {
    return { failed: 0, total: 0, rate: 1, alert: true };
  }
  const rate = failed / total;
  return { failed, total, rate, alert: failed > 0 };
}
