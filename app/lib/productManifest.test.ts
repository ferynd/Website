import { describe, expect, it } from 'vitest';
import {
  PRODUCT_MANIFEST,
  assertProductManifest,
  catalogueHrefs,
  catalogueItems,
  inventoryMarkdown,
  parseProductManifest,
  retiredManifestItems,
  routeFileCandidates,
} from './productManifest';
import { isNavActive } from './navActive';

describe('product manifest schema', () => {
  it('accepts the checked-in manifest', () => {
    expect(assertProductManifest()).toHaveLength(PRODUCT_MANIFEST.length);
  });

  it('rejects missing fields, duplicate routes, and catalogued private items', () => {
    expect(() => parseProductManifest([{ id: 'x' }])).toThrow(/missing/);
    const sample = { ...PRODUCT_MANIFEST[0] };
    expect(() => parseProductManifest([sample, { ...sample, id: 'other' }])).toThrow(/duplicate route/);
    expect(() => parseProductManifest([{
      ...PRODUCT_MANIFEST.find((item) => item.id === 'japan-operational-itinerary'),
      catalogue: true,
    }])).toThrow(/cannot be catalogued/);
  });
});

describe('catalogue derivation', () => {
  it('lists live public catalogue routes and omits retired products', () => {
    expect(catalogueItems('games').map((item) => item.route)).toEqual([
      '/games/noir_detective_idea/index.html',
      '/games/Emeril_A_World_Divided/index.html',
    ]);
    expect(catalogueHrefs('trips')).toEqual(['/trips/ChicagoTripItinerary/index.html']);
    expect(catalogueHrefs()).not.toContain('/trips/JapanTrip.html');
    expect(catalogueHrefs()).not.toContain('/tools/cifi-research-estimator');
    expect(retiredManifestItems().map((item) => item.id)).toEqual([
      'japan-operational-itinerary',
      'cifi-research-estimator',
    ]);
  });

  it('resolves static and app-router route files', () => {
    expect(routeFileCandidates('/tools/trip-cost')).toContain('app/tools/trip-cost/page.tsx');
    expect(routeFileCandidates('/games/noir_detective_idea/index.html')).toEqual([
      'public/games/noir_detective_idea/index.html',
    ]);
    expect(routeFileCandidates('/../private')).toEqual([]);
  });

  it('renders a stable inventory that keeps retired items uncatalogued', () => {
    const markdown = inventoryMarkdown();
    expect(markdown).toContain('| japan-operational-itinerary |');
    expect(markdown).toContain('| no |');
    expect(markdown).not.toMatch(/japan-operational-itinerary \|.*\| yes \|/);
  });
});

describe('nav section matching', () => {
  it('marks nested tool, game, and trip routes active', () => {
    expect(isNavActive('/tools/transcriber', '/tools')).toBe(true);
    expect(isNavActive('/tools', '/tools')).toBe(true);
    expect(isNavActive('/games/noir_detective_idea/index.html', '/games')).toBe(true);
    expect(isNavActive('/trips', '/tools')).toBe(false);
    expect(isNavActive('/toolshed', '/tools')).toBe(false);
    expect(isNavActive('/', '/')).toBe(true);
    expect(isNavActive('/tools', '/')).toBe(false);
  });
});
