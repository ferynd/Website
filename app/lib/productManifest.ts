/**
 * Typed product manifest (AR-07). Single source of truth for site catalogues,
 * route inventory, lifecycle, sensitivity, and static-page contracts.
 *
 * Retired/removed products stay in this file so CI can assert they are absent
 * from public catalogues and from the served tree. They must never be listed.
 */

export const PRODUCT_SECTIONS = ['games', 'tools', 'trips', 'site'] as const;
export type ProductSection = (typeof PRODUCT_SECTIONS)[number];

export const PRODUCT_LIFECYCLES = ['active', 'beta', 'archived', 'retired'] as const;
export type ProductLifecycle = (typeof PRODUCT_LIFECYCLES)[number];

export const PRODUCT_SENSITIVITIES = ['public', 'sign-in', 'admin', 'private'] as const;
export type ProductSensitivity = (typeof PRODUCT_SENSITIVITIES)[number];

export const IMPLEMENTATION_TYPES = ['app-router', 'static-html'] as const;
export type ImplementationType = (typeof IMPLEMENTATION_TYPES)[number];

export const ARCHIVE_STATUSES = ['live', 'archived', 'removed'] as const;
export type ArchiveStatus = (typeof ARCHIVE_STATUSES)[number];

export const PERSISTENCE_KINDS = ['none', 'local', 'account', 'shared'] as const;
export type PersistenceKind = (typeof PERSISTENCE_KINDS)[number];

export const CATALOGUE_ICONS = [
  'drama',
  'swords',
  'mic',
  'tv',
  'heart-handshake',
  'plane',
  'dices',
  'calculator',
  'cooking-pot',
  'heart-pulse',
  'bar-chart',
  'map',
] as const;
export type CatalogueIcon = (typeof CATALOGUE_ICONS)[number];

export type ProductManifestItem = {
  id: string;
  title: string;
  description: string;
  section: ProductSection;
  route: string;
  lifecycle: ProductLifecycle;
  sensitivity: ProductSensitivity;
  implementationType: ImplementationType;
  owner: string;
  backLink: string | null;
  externalDependencies: readonly string[];
  archiveStatus: ArchiveStatus;
  /** When true, the item appears on its public section catalogue. */
  catalogue: boolean;
  icon: CatalogueIcon | null;
  persistence: PersistenceKind;
  destination?: string;
  dateRange?: string;
};

export const PRODUCT_MANIFEST_VERSION = 1;

const OWNER = 'james-berto';

export const PRODUCT_MANIFEST: readonly ProductManifestItem[] = [
  {
    id: 'noir-detective-idea',
    title: 'Noir Detective Idea',
    description: 'An interactive detective story concept.',
    section: 'games',
    route: '/games/noir_detective_idea/index.html',
    lifecycle: 'active',
    sensitivity: 'public',
    implementationType: 'static-html',
    owner: OWNER,
    backLink: '/games',
    externalDependencies: ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'],
    archiveStatus: 'live',
    catalogue: true,
    icon: 'drama',
    persistence: 'none',
  },
  {
    id: 'emeril-a-world-divided',
    title: 'Emeril: A World Divided',
    description: 'An interactive lore page for a world of lost magic and warring factions.',
    section: 'games',
    route: '/games/Emeril_A_World_Divided/index.html',
    lifecycle: 'active',
    sensitivity: 'public',
    implementationType: 'static-html',
    owner: OWNER,
    backLink: '/games',
    externalDependencies: ['https://fonts.googleapis.com', 'https://fonts.gstatic.com'],
    archiveStatus: 'live',
    catalogue: true,
    icon: 'swords',
    persistence: 'none',
  },
  {
    id: 'transcriber',
    title: 'Transcriber',
    description: 'Private tool: upload a long recording and get a cleaned, speaker-labeled, timestamped transcript.',
    section: 'tools',
    route: '/tools/transcriber',
    lifecycle: 'active',
    sensitivity: 'admin',
    implementationType: 'app-router',
    owner: OWNER,
    backLink: '/tools',
    externalDependencies: [],
    archiveStatus: 'live',
    catalogue: true,
    icon: 'mic',
    persistence: 'local',
  },
  {
    id: 'shows',
    title: 'Show Tracker',
    description: 'Track anime, shows, and movies with your group. Rate, score, and get AI-powered mood-based picks.',
    section: 'tools',
    route: '/tools/shows',
    lifecycle: 'active',
    sensitivity: 'sign-in',
    implementationType: 'app-router',
    owner: OWNER,
    backLink: '/tools',
    externalDependencies: [],
    archiveStatus: 'live',
    catalogue: true,
    icon: 'tv',
    persistence: 'shared',
  },
  {
    id: 'conflict-tracker',
    title: 'Conflict Tracker',
    description: 'A private place to reflect after conflict, track what each person is owning, and notice patterns over time.',
    section: 'tools',
    route: '/tools/conflict-tracker',
    lifecycle: 'active',
    sensitivity: 'sign-in',
    implementationType: 'app-router',
    owner: OWNER,
    backLink: '/tools',
    externalDependencies: [],
    archiveStatus: 'live',
    catalogue: true,
    icon: 'heart-handshake',
    persistence: 'shared',
  },
  {
    id: 'trip-planner',
    title: 'Trip Planner',
    description: 'Collaborative itinerary planner with realtime timelines, shared ideas, and map panels.',
    section: 'tools',
    route: '/tools/trip-planner',
    lifecycle: 'active',
    sensitivity: 'sign-in',
    implementationType: 'app-router',
    owner: OWNER,
    backLink: '/tools',
    externalDependencies: [],
    archiveStatus: 'live',
    catalogue: true,
    icon: 'plane',
    persistence: 'shared',
  },
  {
    id: 'date-night',
    title: 'Date Night Roulette',
    description: 'Spin to pick a random date idea and modifier, log how it went.',
    section: 'tools',
    route: '/tools/date-night',
    lifecycle: 'active',
    sensitivity: 'sign-in',
    implementationType: 'app-router',
    owner: OWNER,
    backLink: '/tools',
    externalDependencies: [],
    archiveStatus: 'live',
    catalogue: true,
    icon: 'dices',
    persistence: 'shared',
  },
  {
    id: 'trip-cost',
    title: 'Trip Cost Calculator',
    description: 'Split expenses and calculate balances for a group trip.',
    section: 'tools',
    route: '/tools/trip-cost',
    lifecycle: 'active',
    sensitivity: 'sign-in',
    implementationType: 'app-router',
    owner: OWNER,
    backLink: '/tools',
    externalDependencies: [],
    archiveStatus: 'live',
    catalogue: true,
    icon: 'calculator',
    persistence: 'shared',
  },
  {
    id: 'recipe-standardizer',
    title: 'Recipe Standardizer',
    description: 'Paste a ChatGPT-converted recipe as strict JSON, then stage prep groups, execute with named results, check nutrition and export it to the Nutrition Tracker, scale, and save — a phone-first kitchen workflow.',
    section: 'tools',
    route: '/tools/recipe-standardizer',
    lifecycle: 'active',
    sensitivity: 'sign-in',
    implementationType: 'app-router',
    owner: OWNER,
    backLink: '/tools',
    externalDependencies: [],
    archiveStatus: 'live',
    catalogue: true,
    icon: 'cooking-pot',
    persistence: 'account',
  },
  {
    id: 'calorie-tracker',
    title: 'Nutrition Tracker',
    description: 'Log meals, track full nutrition, monitor energy trends, and auto-generate targets from your profile and weight history.',
    section: 'tools',
    route: '/tools/CalorieTracker/index.html',
    lifecycle: 'active',
    sensitivity: 'sign-in',
    implementationType: 'static-html',
    owner: OWNER,
    backLink: '/tools',
    externalDependencies: [
      'https://cdnjs.cloudflare.com',
      'https://fonts.googleapis.com',
    ],
    archiveStatus: 'live',
    catalogue: true,
    icon: 'heart-pulse',
    persistence: 'account',
  },
  {
    id: 'social-security-guide',
    title: 'Social Security (interactive guide)',
    description: 'Learn how benefits and earnings interact through simulations.',
    section: 'tools',
    route: '/tools/social-security/index.html',
    lifecycle: 'active',
    sensitivity: 'public',
    implementationType: 'static-html',
    owner: OWNER,
    backLink: '/tools',
    externalDependencies: [
      'https://cdn.jsdelivr.net',
      'https://fonts.googleapis.com',
      'https://fonts.gstatic.com',
    ],
    archiveStatus: 'live',
    catalogue: true,
    icon: 'bar-chart',
    persistence: 'none',
  },
  {
    id: 'social-security-calculator',
    title: 'Social Security (calculator)',
    description: 'Visualize the financial impact of different claiming strategies.',
    section: 'tools',
    route: '/tools/social-security-calculator/index.html',
    lifecycle: 'active',
    sensitivity: 'public',
    implementationType: 'static-html',
    owner: OWNER,
    backLink: '/tools',
    externalDependencies: [
      'https://cdn.jsdelivr.net',
      'https://fonts.googleapis.com',
    ],
    archiveStatus: 'live',
    catalogue: true,
    icon: 'bar-chart',
    persistence: 'local',
  },
  {
    id: 'chicago-trip',
    title: 'Chicago Trip Itinerary',
    description: 'A published retrospective itinerary for a weekend trip to Chicago.',
    section: 'trips',
    route: '/trips/ChicagoTripItinerary/index.html',
    lifecycle: 'archived',
    sensitivity: 'public',
    implementationType: 'static-html',
    owner: OWNER,
    backLink: '/trips',
    externalDependencies: [
      'https://cdn.jsdelivr.net',
      'https://fonts.googleapis.com',
      'https://fonts.gstatic.com',
    ],
    archiveStatus: 'live',
    catalogue: true,
    icon: 'map',
    persistence: 'none',
    destination: 'Chicago',
    dateRange: 'Weekend retrospective',
  },
  {
    id: 'style-guide',
    title: 'Style Guide',
    description: 'Design tokens and shared component examples.',
    section: 'site',
    route: '/style-guide',
    lifecycle: 'active',
    sensitivity: 'public',
    implementationType: 'app-router',
    owner: OWNER,
    backLink: '/',
    externalDependencies: [],
    archiveStatus: 'live',
    catalogue: false,
    icon: null,
    persistence: 'none',
  },
  {
    id: 'japan-operational-itinerary',
    title: 'Japan operational itinerary',
    description: 'Retired operational itinerary. Removed from public catalogues under AR-00.',
    section: 'trips',
    route: '/trips/JapanTrip.html',
    lifecycle: 'retired',
    sensitivity: 'private',
    implementationType: 'static-html',
    owner: OWNER,
    backLink: null,
    externalDependencies: [],
    archiveStatus: 'removed',
    catalogue: false,
    icon: null,
    persistence: 'none',
  },
  {
    id: 'cifi-research-estimator',
    title: 'CIFI Research Estimator',
    description: 'Retired unused calculator. Removed from catalogues; the route returns 404.',
    section: 'tools',
    route: '/tools/cifi-research-estimator',
    lifecycle: 'retired',
    sensitivity: 'private',
    implementationType: 'app-router',
    owner: OWNER,
    backLink: null,
    externalDependencies: [],
    archiveStatus: 'removed',
    catalogue: false,
    icon: null,
    persistence: 'none',
  },
];

export const CATALOGUE_SECTIONS = ['games', 'tools', 'trips'] as const;
export type CatalogueSection = (typeof CATALOGUE_SECTIONS)[number];

export const RETIRED_PUBLIC_PATHS = [
  '/trips/JapanTrip.html',
  '/tools/cifi-research-estimator',
] as const;

const REQUIRED_KEYS: (keyof ProductManifestItem)[] = [
  'id',
  'title',
  'description',
  'section',
  'route',
  'lifecycle',
  'sensitivity',
  'implementationType',
  'owner',
  'backLink',
  'externalDependencies',
  'archiveStatus',
  'catalogue',
  'icon',
  'persistence',
];

function isOneOf<T extends string>(value: unknown, allowed: readonly T[]): value is T {
  return typeof value === 'string' && (allowed as readonly string[]).includes(value);
}

export function parseProductManifest(input: unknown): ProductManifestItem[] {
  if (!Array.isArray(input)) {
    throw new Error('manifest: expected an array');
  }
  const seenIds = new Set<string>();
  const seenRoutes = new Set<string>();
  return input.map((raw, index) => {
    if (!raw || typeof raw !== 'object') {
      throw new Error(`manifest: item ${index} is not an object`);
    }
    const item = raw as Record<string, unknown>;
    for (const key of REQUIRED_KEYS) {
      if (!(key in item)) throw new Error(`manifest: item ${index} missing ${key}`);
    }
    if (typeof item.id !== 'string' || !item.id.trim()) throw new Error(`manifest: item ${index} has an invalid id`);
    if (seenIds.has(item.id)) throw new Error(`manifest: duplicate id ${item.id}`);
    seenIds.add(item.id);
    if (typeof item.title !== 'string' || !item.title.trim()) throw new Error(`manifest: ${item.id} has an invalid title`);
    if (typeof item.description !== 'string' || !item.description.trim()) {
      throw new Error(`manifest: ${item.id} has an invalid description`);
    }
    if (!isOneOf(item.section, PRODUCT_SECTIONS)) throw new Error(`manifest: ${item.id} has an invalid section`);
    if (typeof item.route !== 'string' || !item.route.startsWith('/') || item.route.startsWith('//')) {
      throw new Error(`manifest: ${item.id} has an invalid route`);
    }
    if (item.route.includes('..')) throw new Error(`manifest: ${item.id} route escapes the site`);
    if (seenRoutes.has(item.route)) throw new Error(`manifest: duplicate route ${item.route}`);
    seenRoutes.add(item.route);
    if (!isOneOf(item.lifecycle, PRODUCT_LIFECYCLES)) throw new Error(`manifest: ${item.id} has an invalid lifecycle`);
    if (!isOneOf(item.sensitivity, PRODUCT_SENSITIVITIES)) throw new Error(`manifest: ${item.id} has an invalid sensitivity`);
    if (!isOneOf(item.implementationType, IMPLEMENTATION_TYPES)) {
      throw new Error(`manifest: ${item.id} has an invalid implementationType`);
    }
    if (typeof item.owner !== 'string' || !item.owner.trim()) throw new Error(`manifest: ${item.id} has an invalid owner`);
    if (item.backLink !== null && (typeof item.backLink !== 'string' || !item.backLink.startsWith('/'))) {
      throw new Error(`manifest: ${item.id} has an invalid backLink`);
    }
    if (!Array.isArray(item.externalDependencies) || item.externalDependencies.some((dep) => typeof dep !== 'string')) {
      throw new Error(`manifest: ${item.id} has invalid externalDependencies`);
    }
    if (!isOneOf(item.archiveStatus, ARCHIVE_STATUSES)) throw new Error(`manifest: ${item.id} has an invalid archiveStatus`);
    if (typeof item.catalogue !== 'boolean') throw new Error(`manifest: ${item.id} has an invalid catalogue flag`);
    if (item.icon !== null && !isOneOf(item.icon, CATALOGUE_ICONS)) {
      throw new Error(`manifest: ${item.id} has an invalid icon`);
    }
    if (!isOneOf(item.persistence, PERSISTENCE_KINDS)) throw new Error(`manifest: ${item.id} has an invalid persistence`);
    if (item.catalogue && (item.lifecycle === 'retired' || item.archiveStatus === 'removed' || item.sensitivity === 'private')) {
      throw new Error(`manifest: ${item.id} cannot be catalogued while retired, removed, or private`);
    }
    if (item.lifecycle === 'retired' && item.archiveStatus !== 'removed') {
      throw new Error(`manifest: ${item.id} is retired but archiveStatus is not removed`);
    }
    return item as ProductManifestItem;
  });
}

export function assertProductManifest(items: readonly ProductManifestItem[] = PRODUCT_MANIFEST): ProductManifestItem[] {
  return parseProductManifest(items);
}

export function catalogueItems(
  section: CatalogueSection,
  items: readonly ProductManifestItem[] = PRODUCT_MANIFEST,
): ProductManifestItem[] {
  return items.filter((item) => (
    item.section === section
    && item.catalogue
    && item.archiveStatus === 'live'
    && item.lifecycle !== 'retired'
    && item.sensitivity !== 'private'
  ));
}

export function catalogueHrefs(
  section?: CatalogueSection,
  items: readonly ProductManifestItem[] = PRODUCT_MANIFEST,
): string[] {
  const selected = section ? catalogueItems(section, items) : CATALOGUE_SECTIONS.flatMap((name) => catalogueItems(name, items));
  return selected.map((item) => item.route);
}

export function liveManifestItems(items: readonly ProductManifestItem[] = PRODUCT_MANIFEST): ProductManifestItem[] {
  return items.filter((item) => item.archiveStatus === 'live' && item.lifecycle !== 'retired');
}

export function retiredManifestItems(items: readonly ProductManifestItem[] = PRODUCT_MANIFEST): ProductManifestItem[] {
  return items.filter((item) => item.lifecycle === 'retired' || item.archiveStatus === 'removed');
}

export function accessLabel(sensitivity: ProductSensitivity): string {
  if (sensitivity === 'admin') return 'Admin only';
  if (sensitivity === 'sign-in') return 'Sign-in';
  if (sensitivity === 'private') return 'Private';
  return 'Public';
}

export function persistenceLabel(persistence: PersistenceKind): string {
  if (persistence === 'shared') return 'Shared group';
  if (persistence === 'account') return 'Account';
  if (persistence === 'local') return 'Local';
  return 'No saved data';
}

export function lifecycleLabel(lifecycle: ProductLifecycle): string {
  if (lifecycle === 'archived') return 'Retrospective';
  if (lifecycle === 'beta') return 'Beta';
  if (lifecycle === 'retired') return 'Retired';
  return 'Active';
}

export function routeFileCandidates(route: string): string[] {
  const path = decodeURIComponent(route.split(/[?#]/)[0]).replace(/^\/+|\/+$/g, '');
  if (!path || path.split('/').includes('..')) return path ? [] : ['app/page.tsx'];
  if (path.endsWith('.html')) return [`public/${path}`];
  return [`app/${path}/page.tsx`, `public/${path}`, `public/${path}/index.html`];
}

export function inventoryMarkdown(items: readonly ProductManifestItem[] = PRODUCT_MANIFEST): string {
  const lines = [
    '# Product inventory',
    '',
    'Generated from `app/lib/productManifest.ts`. Do not edit this list by hand.',
    '',
    '| Id | Title | Route | Section | Lifecycle | Sensitivity | Implementation | Archive | Catalogue |',
    '| --- | --- | --- | --- | --- | --- | --- | --- | --- |',
  ];
  for (const item of items) {
    lines.push(
      `| ${item.id} | ${item.title} | \`${item.route}\` | ${item.section} | ${item.lifecycle} | ${item.sensitivity} | ${item.implementationType} | ${item.archiveStatus} | ${item.catalogue ? 'yes' : 'no'} |`,
    );
  }
  lines.push('');
  return lines.join('\n');
}
