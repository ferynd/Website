const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);
const MAX_SAME_ORIGIN_HOPS = 5;

export function isRedirectStatus(status) {
  return REDIRECT_STATUSES.has(status);
}

/**
 * Parse a probe target against the allowed smoke origin. Absolute URLs stay
 * absolute so a path such as `//example.org/path` cannot be reparsed as another
 * host. Off-origin, credentialed, or non-http(s) targets are rejected.
 */
export function allowedProbeUrl(allowedBase, pathOrUrl) {
  try {
    const url = pathOrUrl instanceof URL
      ? new URL(pathOrUrl.href)
      : new URL(String(pathOrUrl), allowedBase);
    url.hash = '';
    if (url.origin !== allowedBase.origin) return null;
    if (url.username || url.password) return null;
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
    return url;
  } catch {
    return null;
  }
}

/**
 * Resolve a Location header against the URL that returned the redirect, then
 * keep only same-origin http(s) targets. The validated absolute URL is returned
 * so callers never reparse a path that could change authority.
 */
export function sameOriginRedirectUrl(allowedBase, currentUrl, location) {
  if (!location || typeof location !== 'string') return null;
  const current = allowedProbeUrl(allowedBase, currentUrl);
  if (!current) return null;
  try {
    return allowedProbeUrl(allowedBase, new URL(location, current));
  } catch {
    return null;
  }
}

/**
 * Follow same-origin redirects for a GET probe. `request` receives a validated
 * absolute URL and must not follow redirects itself.
 */
export async function followSameOriginRedirects({
  allowedBase,
  start,
  request,
  maxHops = MAX_SAME_ORIGIN_HOPS,
}) {
  let current = allowedProbeUrl(allowedBase, start);
  if (!current) return { status: 0, headers: new Headers(), body: '', url: null };
  const seen = new Set();
  for (let hop = 0; hop <= maxHops; hop++) {
    if (seen.has(current.href)) return { status: 0, headers: new Headers(), body: '', url: current };
    seen.add(current.href);
    const response = await request(current);
    if (!isRedirectStatus(response.status)) return { ...response, url: current };
    const next = sameOriginRedirectUrl(allowedBase, current, response.headers.get('location'));
    if (!next) return { ...response, url: current };
    current = next;
  }
  return { status: 0, headers: new Headers(), body: '', url: current };
}

/**
 * Every Next.js JavaScript chunk path referenced by an HTML page, via
 * <script src> or <link href> (preload/modulepreload). Absolute URLs are reduced
 * to their path (probes only go to the smoke base) and query strings are dropped
 * so the `.map` probe targets the file path itself.
 */
export function scriptChunks(html) {
  const chunks = new Set();
  for (const match of html.matchAll(/<(?:script|link)\b[^>]*\b(?:src|href)\s*=\s*["']((?:https?:\/\/[^/"']+)?\/_next\/static\/[^"'?#<>]+\.js)(?:[?#][^"'<>]*)?["']/gi)) {
    chunks.add(match[1].replace(/^https?:\/\/[^/]+/i, ''));
  }
  return [...chunks].sort();
}
