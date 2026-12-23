const REDIRECT_STATUSES = new Set([301, 302, 303, 307, 308]);

export function isRedirectStatus(status) {
  return REDIRECT_STATUSES.has(status);
}

/**
 * Resolve a Location header against the smoke base. Same-origin http(s) targets
 * become a path the probe can request; anything else is rejected so a public
 * endpoint cannot bounce the check onto another host.
 */
export function sameOriginRedirectPath(base, location) {
  if (!location || typeof location !== 'string') return null;
  try {
    const next = new URL(location, base);
    if (next.origin !== base.origin) return null;
    if (next.username || next.password) return null;
    if (next.protocol !== 'http:' && next.protocol !== 'https:') return null;
    return `${next.pathname}${next.search}`;
  } catch {
    return null;
  }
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
