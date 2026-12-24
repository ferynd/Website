import { describe, expect, it } from 'vitest';
import { cataloguePageErrors, manifestCatalogueErrors, routeCandidates } from '../lib/catalogue.mjs';
import { inventoryErrors, staticPageErrors, staticSinkErrors } from '../lib/static-safety.mjs';

const live = {
  id: 'example',
  title: 'Example',
  route: '/tools/example/index.html',
  lifecycle: 'active',
  sensitivity: 'public',
  implementationType: 'static-html',
  archiveStatus: 'live',
  catalogue: true,
  backLink: '/tools',
  externalDependencies: ['https://cdn.example.test'],
};

const retired = {
  id: 'japan-operational-itinerary',
  title: 'Japan operational itinerary',
  route: '/trips/JapanTrip.html',
  lifecycle: 'retired',
  sensitivity: 'private',
  implementationType: 'static-html',
  archiveStatus: 'removed',
  catalogue: false,
};

describe('manifest catalogue validation', () => {
  it('fails missing, private-leaked, and uncatalogued public routes', () => {
    const exists = (file: string) => file === 'public/tools/example/index.html';
    expect(manifestCatalogueErrors([live], exists, ['public/tools/example/index.html'])).toEqual([]);
    expect(manifestCatalogueErrors([live], () => false, [])).toContain('manifest-route: example -> /tools/example/index.html');
    expect(manifestCatalogueErrors([{ ...retired, catalogue: true }], () => false, [])).toContain(
      'catalogue-private: japan-operational-itinerary -> /trips/JapanTrip.html',
    );
    expect(manifestCatalogueErrors([retired], (file: string) => file === 'public/trips/JapanTrip.html', [])).toContain(
      'retired-route-present: /trips/JapanTrip.html',
    );
    expect(manifestCatalogueErrors([live], exists, ['public/tools/example/index.html', 'public/tools/stray/index.html'])).toContain(
      'uncatalogued-public-html: public/tools/stray/index.html',
    );
  });

  it('requires catalogue pages to derive from the manifest and omit retired routes', () => {
    expect(cataloguePageErrors({
      'app/tools/page.tsx': "import { catalogueItems } from '@/app/lib/productManifest';",
    }, [retired])).toEqual([]);
    expect(cataloguePageErrors({
      'app/tools/page.tsx': '<a href="/tools/cifi-research-estimator">CIFI</a>',
    }, [retired]).some((error: string) => error.startsWith('catalogue-'))).toBe(true);
  });

  it('keeps path-escape candidates empty', () => {
    expect(routeCandidates('/../private')).toEqual([]);
  });
});

describe('static safety validators', () => {
  it('fails unsafe sinks, missing back links, undeclared CDNs, and implementation titles', () => {
    expect(staticSinkErrors('public/tools/example/index.html', 'node.innerHTML = `<p>${user.name}</p>`;')).toEqual([
      'static-sink: public/tools/example/index.html:1 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors('public/tools/example/index.html', 'node.innerHTML = `<p>${escapeHtml(user.name)}</p>`;')).toEqual([]);
    expect(staticSinkErrors(
      'public/tools/example/index.html',
      'node.innerHTML = `\n  <p>${user.name}</p>\n`;',
    )).toEqual([
      'static-sink: public/tools/example/index.html:1 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors(
      'public/tools/example/index.html',
      'node.innerHTML = `\n  <p>${escapeHtml(user.name)}</p>\n`;',
    )).toEqual([]);
    expect(staticSinkErrors(
      'public/tools/example/index.html',
      'node.innerHTML = rows.map((value) => `\n  <p>${value ?? \'—\'}</p>\n`).join(\'\');\nlater.name;',
    )).toEqual([]);
    expect(staticSinkErrors(
      'public/tools/example/index.html',
      'node.innerHTML = `<p>${escapeHtml(user.name)}</p><p>${user.email}</p>`;',
    )).toEqual([
      'static-sink: public/tools/example/index.html:1 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors(
      'public/tools/example/index.html',
      'node.innerHTML = `<p>${escapeHtml(user.name)}</p><p>${escapeHtml(user.email)}</p>`;',
    )).toEqual([]);
    expect(staticSinkErrors(
      'public/tools/example/index.html',
      '<p>Owner\'s tool</p><script>node.innerHTML = `<p>${user.name}</p>`;</script>',
    )).toEqual([
      'static-sink: public/tools/example/index.html:1 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors(
      'public/tools/example/index.html',
      '<p>Owner\'s tool</p><script>node.innerHTML = `<p>${escapeHtml(user.name)}</p>`;</script>',
    )).toEqual([]);
    expect(staticSinkErrors(
      'public/tools/example/index.html',
      '<!-- Owner\'s note -->\n<script>\nnode.innerHTML = user.email;\n</script>',
    )).toEqual([
      'static-sink: public/tools/example/index.html:3 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors(
      'public/tools/example/app.js',
      'const broken = \'oops\nnode.innerHTML = user.name;',
    )).toEqual([
      'static-sink: public/tools/example/app.js:2 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors(
      'public/tools/example/index.html',
      'node.innerHTML = `<p>${user.name}</p>`; // escapeHtml(user.name)',
    )).toEqual([
      'static-sink: public/tools/example/index.html:1 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors(
      'public/tools/example/index.html',
      'node.innerHTML = escapeHtml(user.name) + user.email;',
    )).toEqual([
      'static-sink: public/tools/example/index.html:1 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors(
      'public/tools/example/app.js',
      'const re = /\'/;\nnode.innerHTML = `<p>${user.name}</p>`;',
    )).toEqual([
      'static-sink: public/tools/example/app.js:2 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors(
      'public/tools/example/app.js',
      'if (ok) /foo\'/.test(value); node.innerHTML = user.name;',
    )).toEqual([
      'static-sink: public/tools/example/app.js:1 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors(
      'public/tools/example/app.js',
      'function read() { return /\'/; } node.innerHTML = user.email;',
    )).toEqual([
      'static-sink: public/tools/example/app.js:1 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors(
      'public/tools/example/app.js',
      'node.innerHTML = escapeHtml(`<p>${user.name}</p>`);',
    )).toEqual([]);
    expect(staticSinkErrors(
      'public/tools/example/app.js',
      'node.innerHTML = escapeHtml(`<p>${user.name}</p>`) + user.email;',
    )).toEqual([
      'static-sink: public/tools/example/app.js:1 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors(
      'public/tools/example/app.js',
      'node.innerHTML = `${escapeHtml(user.name) + user.email}`;',
    )).toEqual([
      'static-sink: public/tools/example/app.js:1 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors(
      'public/tools/example/index.html',
      '<p>Owner\'s tool</p><script type="module">node.innerHTML = `<p>${user.name}</p>`;</script>',
    )).toEqual([
      'static-sink: public/tools/example/index.html:1 interpolates untrusted data into an HTML sink',
    ]);
    expect(staticSinkErrors(
      'public/tools/example/app.js',
      'const text = "node.innerHTML = user.name";\n/* node.innerHTML = user.email; */',
    )).toEqual([]);
    expect(staticSinkErrors('public/tools/example/index.html', 'eval(payload); document.write(html);')).toEqual([
      'static-sink: public/tools/example/index.html uses eval',
      'static-sink: public/tools/example/index.html uses document.write',
    ]);
    expect(staticPageErrors('public/tools/example/index.html', '<title>Tool — Fixed</title><a href="/">Hub</a>', live)).toEqual(
      expect.arrayContaining([
        'static-title: public/tools/example/index.html still has an implementation-note title',
        'back-link: public/tools/example/index.html missing /tools',
      ]),
    );
    expect(staticPageErrors(
      'public/tools/example/index.html',
      '<script src="https://evil.example/x.js"></script><a href="/tools">Tools</a>',
      live,
    )).toContain('external-dep: public/tools/example/index.html loads undeclared https://evil.example');
    expect(staticPageErrors(
      'public/tools/example/index.html',
      '<script src="https://cdn.tailwindcss.com"></script><a href="/tools">Tools</a>',
      live,
    )).toContain('static-cdn: public/tools/example/index.html loads a Tailwind browser CDN');
  });

  it('fails a stale or leaking docs inventory', () => {
    expect(inventoryErrors('| example | Example | `/tools/example/index.html` |', [live])).toEqual([]);
    expect(inventoryErrors('no routes here', [live])).toContain('docs-inventory: missing /tools/example/index.html');
    expect(inventoryErrors('| japan-operational-itinerary | Japan | `/trips/JapanTrip.html` | trips | retired | private | static-html | removed | yes |', [retired]))
      .toContain('docs-inventory: retired or private japan-operational-itinerary listed as catalogued');
  });
});
