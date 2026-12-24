// Catalogue routes now come from the typed product manifest (AR-07).
export const CATALOGUES = ['/tools', '/games', '/trips'];

export function catalogueHrefs(source) {
  // Kept for smoke HTML assertions that still look for rendered hrefs.
  return [...new Set([...source.matchAll(/\bhref\s*(?::|=)\s*(?:\{\s*)?['"](\/[^'"\s]*)['"]/g)]
    .map((match) => match[1]).filter((href) => !href.startsWith('//')))];
}

export function routeCandidates(href) {
  const path = decodeURIComponent(href.split(/[?#]/)[0]).replace(/^\/+|\/+$/g, '');
  if (path.split('/').includes('..')) return [];
  if (!path) return ['app/page.tsx'];
  if (path.endsWith('.html')) return [`public/${path}`];
  return [`app/${path}/page.tsx`, `public/${path}`, `public/${path}/index.html`];
}

export function catalogueErrors(pages, exists) {
  return Object.entries(pages).flatMap(([file, source]) => catalogueHrefs(source)
    .filter((href) => !routeCandidates(href).some(exists))
    .map((href) => `catalogue: ${file} -> ${href}`));
}

const PUBLIC_HTML = /^public\/(?:games|tools|trips)\/.+\/index\.html$/;

export function manifestCatalogueErrors(manifest, exists, publicFiles = []) {
  const errors = [];
  const live = manifest.filter((item) => item.archiveStatus === 'live' && item.lifecycle !== 'retired');
  const catalogued = manifest.filter((item) => item.catalogue);

  for (const item of manifest) {
    if (item.catalogue && (item.sensitivity === 'private' || item.lifecycle === 'retired' || item.archiveStatus === 'removed')) {
      errors.push(`catalogue-private: ${item.id} -> ${item.route}`);
    }
    if (item.lifecycle === 'retired' || item.archiveStatus === 'removed') {
      if (routeCandidates(item.route).some(exists)) errors.push(`retired-route-present: ${item.route}`);
      continue;
    }
    if (!routeCandidates(item.route).some(exists)) errors.push(`manifest-route: ${item.id} -> ${item.route}`);
    if (item.implementationType === 'static-html' && item.backLink) {
      const file = routeCandidates(item.route).find(exists);
      if (file && !publicFiles.includes(file) && !exists(file)) errors.push(`manifest-route: ${item.id} -> ${item.route}`);
    }
  }

  for (const item of catalogued) {
    if (!live.includes(item)) errors.push(`catalogue-not-live: ${item.id}`);
  }

  const cataloguedStatic = new Set(
    catalogued.filter((item) => item.implementationType === 'static-html').map((item) => item.route.replace(/^\//, '')),
  );
  for (const file of publicFiles.filter((name) => PUBLIC_HTML.test(name))) {
    const route = file.replace(/^public\//, '');
    if (![...cataloguedStatic].includes(route) && !live.some((item) => item.route === `/${route}`)) {
      errors.push(`uncatalogued-public-html: ${file}`);
    }
  }
  return errors;
}

export function cataloguePageErrors(pages, manifest) {
  const errors = [];
  for (const [file, source] of Object.entries(pages)) {
    if (file !== 'app/page.tsx' && !source.includes('productManifest') && !source.includes('catalogueItems')) {
      errors.push(`catalogue-source: ${file} does not derive from the product manifest`);
    }
    for (const item of manifest.filter((entry) => entry.catalogue && (entry.lifecycle === 'retired' || entry.sensitivity === 'private'))) {
      if (source.includes(item.route) || source.includes(item.title)) {
        errors.push(`catalogue-leak: ${file} -> ${item.route}`);
      }
    }
    if (/JapanTrip|cifi-research-estimator/i.test(source)) {
      errors.push(`catalogue-leak: ${file} references a retired route`);
    }
  }
  return errors;
}
