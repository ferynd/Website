import http from 'node:http';
import { describe, expect, it } from 'vitest';
import {
  allowedProbeUrl,
  followSameOriginRedirects,
  isRedirectStatus,
  sameOriginRedirectUrl,
  scriptChunks,
} from '../lib/smoke.mjs';

const production = new URL('https://jamesberto.com/');

describe('same-origin smoke redirects', () => {
  it('accepts the Workers static-asset canonicalization of catalogue index.html hrefs', () => {
    expect(isRedirectStatus(307)).toBe(true);
    expect(sameOriginRedirectUrl(production, production, '/tools/CalorieTracker/')?.href).toBe('https://jamesberto.com/tools/CalorieTracker/');
    expect(sameOriginRedirectUrl(production, production, 'https://jamesberto.com/tools/social-security/')?.href).toBe('https://jamesberto.com/tools/social-security/');
  });
  it('resolves a nested relative Location against the redirecting URL, not the site root', () => {
    const current = new URL('https://jamesberto.com/tools/social-security/index.html');
    expect(sameOriginRedirectUrl(production, current, './')?.href).toBe('https://jamesberto.com/tools/social-security/');
  });
  it('keeps a double-slash same-origin Location on the validated host', () => {
    const next = sameOriginRedirectUrl(production, production, 'https://jamesberto.com//example.org/path');
    expect(next?.origin).toBe('https://jamesberto.com');
    expect(next?.href).toBe('https://jamesberto.com//example.org/path');
    expect(allowedProbeUrl(production, next)?.href).toBe('https://jamesberto.com//example.org/path');
    expect(allowedProbeUrl(production, '//example.org/path')).toBeNull();
  });
  it('rejects off-host, credentialed, and unparsable Location values', () => {
    expect(sameOriginRedirectUrl(production, production, 'https://evil.example/tools/CalorieTracker/')).toBeNull();
    expect(sameOriginRedirectUrl(production, production, '//evil.example/phish')).toBeNull();
    expect(sameOriginRedirectUrl(production, production, ['https://user:pass', 'jamesberto.com/tools/CalorieTracker/'].join('@'))).toBeNull();
    expect(sameOriginRedirectUrl(production, production, 'http://jamesberto.com/tools/CalorieTracker/')).toBeNull();
    expect(sameOriginRedirectUrl(production, production, '')).toBeNull();
    expect(sameOriginRedirectUrl(production, production, 'https://[')).toBeNull();
    expect(isRedirectStatus(200)).toBe(false);
    expect(isRedirectStatus(404)).toBe(false);
  });
});

describe('nested relative redirect following', () => {
  it('lands on the nested directory when index.html redirects to ./', async () => {
    const server = http.createServer((req, res) => {
      if (req.url === '/tools/social-security/index.html') {
        res.writeHead(307, { Location: './' });
        res.end();
        return;
      }
      if (req.url === '/tools/social-security/') {
        res.writeHead(404, { 'content-type': 'text/plain' });
        res.end('nested-missing');
        return;
      }
      if (req.url === '/') {
        res.writeHead(200, { 'content-type': 'text/plain' });
        res.end('home');
        return;
      }
      res.writeHead(404);
      res.end();
    });
    await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
    const address = server.address();
    if (!address || typeof address === 'string') throw new Error('expected TCP address');
    const allowedBase = new URL(`http://127.0.0.1:${address.port}/`);
    try {
      const result = await followSameOriginRedirects({
        allowedBase,
        start: '/tools/social-security/index.html',
        request: async (url: URL) => {
          const response = await fetch(url, { redirect: 'manual' });
          return { status: response.status, headers: response.headers, body: await response.text() };
        },
      });
      expect(result.url?.pathname).toBe('/tools/social-security/');
      expect(result.status).toBe(404);
      expect(result.body).toBe('nested-missing');
    } finally {
      await new Promise<void>((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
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
