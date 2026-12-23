import { describe, expect, it } from 'vitest';
import { isRedirectStatus, sameOriginRedirectPath, scriptChunks } from '../lib/smoke.mjs';

const production = new URL('https://jamesberto.com/');

describe('same-origin smoke redirects', () => {
  it('accepts the Workers static-asset canonicalization of catalogue index.html hrefs', () => {
    expect(isRedirectStatus(307)).toBe(true);
    expect(sameOriginRedirectPath(production, '/tools/CalorieTracker/')).toBe('/tools/CalorieTracker/');
    expect(sameOriginRedirectPath(production, 'https://jamesberto.com/tools/social-security/')).toBe('/tools/social-security/');
  });
  it('rejects off-host, credentialed, and unparsable Location values', () => {
    expect(sameOriginRedirectPath(production, 'https://evil.example/tools/CalorieTracker/')).toBeNull();
    expect(sameOriginRedirectPath(production, '//evil.example/phish')).toBeNull();
    expect(sameOriginRedirectPath(production, ['https://user:pass', 'jamesberto.com/tools/CalorieTracker/'].join('@'))).toBeNull();
    expect(sameOriginRedirectPath(production, 'http://jamesberto.com/tools/CalorieTracker/')).toBeNull();
    expect(sameOriginRedirectPath(production, '')).toBeNull();
    expect(sameOriginRedirectPath(production, 'https://[')).toBeNull();
    expect(isRedirectStatus(200)).toBe(false);
    expect(isRedirectStatus(404)).toBe(false);
  });
});

describe('source-map chunk discovery', () => {
  it('returns every referenced Next.js chunk, not only the first script tag', () => {
    const html = [
      '<script src="/_next/static/chunks/webpack-0a1b.js" async=""></script>',
      '<script src="/_next/static/chunks/main-app-2c3d.js?dpl=synthetic" async=""></script>',
      "<link rel=\"preload\" as=\"script\" href='/_next/static/chunks/app/tools/page-4e5f.js'/>",
      '<script src="https://jamesberto.example/_next/static/chunks/abs-6a7b.js"></script>',
      '<script src="/_next/static/chunks/webpack-0a1b.js"></script>',
      '<link rel="stylesheet" href="/_next/static/css/app.css"/>',
      '<script src="https://cdn.example/lib.js"></script>',
      '<script>self.__next_f.push([1,"/_next/static/chunks/inline.js"])</script>',
    ].join('\n');
    expect(scriptChunks(html)).toEqual([
      '/_next/static/chunks/abs-6a7b.js',
      '/_next/static/chunks/app/tools/page-4e5f.js',
      '/_next/static/chunks/main-app-2c3d.js',
      '/_next/static/chunks/webpack-0a1b.js',
    ]);
  });
  it('returns nothing for pages without Next.js chunks', () => {
    expect(scriptChunks('<html><body>static</body></html>')).toEqual([]);
  });
});
