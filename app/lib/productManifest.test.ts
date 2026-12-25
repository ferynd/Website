import { describe, expect, it } from 'vitest';
import {
  PRODUCT_MANIFEST,
  accessLabel,
  assertProductManifest,
  catalogueHrefs,
  catalogueItems,
  inventoryMarkdown,
  lifecycleLabel,
  liveManifestItems,
  parseProductManifest,
  persistenceLabel,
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
    expect(() => parseProductManifest('nope')).toThrow(/expected an array/);
    expect(() => parseProductManifest([null])).toThrow(/not an object/);
    const live = { ...PRODUCT_MANIFEST[0] };
    expect(() => parseProductManifest([{ ...live, id: 'dup' }, { ...live, id: 'dup', route: '/games/other/index.html' }])).toThrow(/duplicate id/);
    expect(() => parseProductManifest([{ ...live, route: 'games/example' }])).toThrow(/invalid route/);
    expect(() => parseProductManifest([{ ...live, route: '/games/../secret' }])).toThrow(/escapes the site/);
    expect(() => parseProductManifest([{ ...live, lifecycle: 'retired', archiveStatus: 'live', catalogue: false }])).toThrow(/archiveStatus is not removed/);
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

  it('labels access, persistence, and lifecycle for live and retired items', () => {
    expect(accessLabel('admin')).toBe('Admin only');
    expect(accessLabel('sign-in')).toBe('Sign-in');
    expect(accessLabel('private')).toBe('Private');
    expect(accessLabel('public')).toBe('Public');
    expect(persistenceLabel('shared')).toBe('Shared group');
    expect(persistenceLabel('account')).toBe('Account');
    expect(persistenceLabel('local')).toBe('Local');
    expect(persistenceLabel('none')).toBe('No saved data');
    expect(lifecycleLabel('archived')).toBe('Retrospective');
    expect(lifecycleLabel('beta')).toBe('Beta');
    expect(lifecycleLabel('retired')).toBe('Retired');
    expect(lifecycleLabel('active')).toBe('Active');
    expect(liveManifestItems().every((item) => item.lifecycle !== 'retired')).toBe(true);
    expect(routeFileCandidates('/')).toEqual(['app/page.tsx']);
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
