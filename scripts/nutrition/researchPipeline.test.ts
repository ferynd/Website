import { it, expect, vi, afterEach } from 'vitest';
import { mkdtemp, readFile, writeFile, symlink, rm, readdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readManifest, validateManifest, stateToDims, selectNextBatch, waveOf, PLANNER_MAX_BATCH, type ManifestEntry } from './manifestReader';
import { parentBatchIdFor } from '../../public/shared/nutrition/research/researchJob.js';
import { readMatchTable, validateMatchTable } from './matchTable';
import { readPinnedBulk, auditPinnedBulk, indexBulk, bulkCacheKey, bulkDatasetMarkerKey, BULK_INDEX_SCHEMA_VERSION, createFdcBulkAdapter } from './fdcBulkReader';
import { createFileResearchStore, createFileSourceCache, assertLocalPath } from './fileResearchStore';
import { createMemorySourceCache, createMemoryResearchStore } from '../../public/shared/nutrition/research/memoryResearchStore.js';
import { createResearchService } from '../../public/shared/nutrition/research/researchService.js';
import { assertCuratedMatchTable } from '../../public/shared/nutrition/research/researchReview.js';
import { parseFdcFood } from '../../public/shared/nutrition/research/fdcFood.js';
import { planReleaseFor } from './researchCli';
import { createResearchJob } from '../../public/shared/nutrition/research/researchJob.js';
import type { ResearchJob } from '../../public/shared/nutrition/research/researchJob.js';
import { coverageReport } from './coverageReport';
import { RESEARCH_CONFIG } from './researchConfig';
const temp: string[] = [];
afterEach(async () => { await Promise.all(temp.splice(0).map(p => rm(p, { recursive: true, force: true }))); vi.unstubAllGlobals(); });
async function dir() { const p = await mkdtemp(path.join(tmpdir(), 'ct62-')); temp.push(p); return p; }
const fixture = 'scripts/fixtures/nutrition/fdc/apple-bulk.json';
it('validates the 1114 queued identities without values, using the shared state vocabulary', async () => {
    const entries = await readManifest();
    expect(entries).toHaveLength(1114);
    expect(entries.every(e => !stateToDims(e.state).needsReview)).toBe(true);
    const bad = structuredClone(entries);
    Object.assign(bad[0], { nutrients: { protein: 2 } });
    expect(() => validateManifest({ schemaVersion: 1, entries: bad })).toThrow('values');
    expect(() => validateManifest({ schemaVersion: 1, entries: [entries[0], entries[0]] })).toThrow('Invalid manifest');
    expect(selectNextBatch(entries, [], {})).toHaveLength(25);
    expect(stateToDims('alien').needsReview).toBe(true);
});
// The authoritative A2 set (docs/nutrition/population-batch-a2-report.md,
// Batch definition): generic usda-first priority-1 positions 26-50 in
// (priority, category, id) order.
const A2_IDS = [
    'tamari-reduced-sodium-as-sold', 'tamari-regular-as-sold', 'tomato-paste-no-added-salt-as-sold', 'tomato-sauce-with-salt-as-sold',
    'vinegar-balsamic-liquid-as-sold', 'vinegar-champagne-liquid-as-sold', 'vinegar-rice-seasoned-liquid-as-sold', 'vinegar-sherry-liquid-as-sold',
    'cheddar-as-sold', 'goat-cheese-soft-chevre-as-sold', 'greek-yogurt-plain-2-percent-fat-as-sold', 'greek-yogurt-plain-5-percent-fat-as-sold',
    'greek-yogurt-plain-nonfat-as-sold', 'half-and-half-as-sold', 'heavy-cream-36-percent-fat-as-sold', 'milk-reduced-fat-2-percent-as-sold',
    'milk-whole-3-25-percent-fat-as-sold', 'mozzarella-low-moisture-part-skim-as-sold', 'parmesan-hard-as-sold', 'yogurt-plain-whole-milk-as-sold',
    'chicken-egg-hard-boiled-cooked-without-added-fat', 'chicken-egg-poached-cooked-without-added-fat', 'chicken-egg-scrambled-cooked-without-added-fat',
    'chicken-egg-white-cooked-without-added-fat', 'chicken-egg-white-raw',
];
const batchIdOf = (next: { id: string; priority: number; category: string }[]) => parentBatchIdFor({ priority: next[0]?.priority, category: next[0]?.category, manifestIds: next.map(e => e.id) });
it('plans wave A as the usda-first lane: A1 on an empty store, then exactly the A2 25 after A1 is seeded', async () => {
    const entries = await readManifest();
    const coconut = entries.find(e => e.id === 'coconut-milk-canned-full-fat-as-sold')!;
    const a1 = selectNextBatch(entries, [], { wave: 'A', max: 25 });
    expect(a1).toHaveLength(25);
    expect(await batchIdOf(a1)).toBe('rb-de5702452450983345068f40');
    const seeded = a1.map(e => ({ target: { manifestId: e.id } }));
    const a2 = selectNextBatch(entries, seeded, { wave: 'A', max: 25 });
    expect(a2.map(e => e.id)).toEqual(A2_IDS);
    expect(a2.map(e => e.id)).not.toContain('coconut-milk-canned-full-fat-as-sold');
    const a2BatchId = await batchIdOf(a2);
    expect(a2BatchId).toBe('rb-c61cabe465685a29a02ff753');
    expect(a2BatchId).toBe(await parentBatchIdFor({ priority: 1, category: 'condiments-sauces', manifestIds: A2_IDS }));
    expect(a2BatchId).not.toBe('rb-7136e61a94abc4f865f3f051');
    // Wave A is exactly the documented eligible set; coconut milk is wave D.
    const waveA = entries.filter(e => waveOf(e) === 'A');
    expect(waveA).toHaveLength(225);
    expect(waveA.every(e => e.priority === 1 && e.kind === 'generic' && e.sourceStrategy === 'usda-first')).toBe(true);
    expect(coconut).toMatchObject({ kind: 'generic', sourceStrategy: 'manufacturer-first', priority: 1 });
    expect(waveOf(coconut)).toBe('D');
    // Coconut milk is never planned in wave A, however far the lane advances.
    let jobs = seeded;
    for (let i = 0; i < 9; i++) {
        const next = selectNextBatch(entries, jobs, { wave: 'A', max: 25 });
        expect(next.some(e => e.id === coconut.id)).toBe(false);
        jobs = [...jobs, ...next.map(e => ({ target: { manifestId: e.id } }))];
    }
    expect(new Set(jobs.map(j => j.target.manifestId)).size).toBe(225);
});
function syntheticEntries(count: number): ManifestEntry[] {
    return Array.from({ length: count }, (_, index) => ({
        id: `item-${String(index).padStart(4, '0')}`,
        name: `Item ${index}`,
        category: 'produce',
        kind: 'generic',
        state: 'raw',
        priority: 1,
        sourceStrategy: 'usda-first',
        status: 'queued',
    }));
}
it('clamps the planner batch to PLANNER_MAX_BATCH and keeps the default at 25', () => {
    const entries = syntheticEntries(250);
    expect(PLANNER_MAX_BATCH).toBe(500);
    expect(selectNextBatch(entries, [], { max: 200 })).toHaveLength(200);
    expect(selectNextBatch(entries, [], { max: 200 }).map(entry => entry.id)).toEqual(entries.slice(0, 200).map(entry => entry.id));
    expect(selectNextBatch(entries, [], { max: 10000 })).toHaveLength(250);
    expect(selectNextBatch(entries, [], {})).toHaveLength(25);
    expect(selectNextBatch(entries, [], { max: 25 })).toHaveLength(25);
});
it('skips a published id with no job, and keeps A1-A3 ids when those published ids are already job-covered', async () => {
    const entries = syntheticEntries(5);
    const published = ['item-0002'];
    expect(selectNextBatch(entries, [], { max: 5, publishedIds: published }).map(entry => entry.id)).toEqual(['item-0000', 'item-0001', 'item-0003', 'item-0004']);
    expect(selectNextBatch(entries, [], { max: 5, publishedIds: new Set(published) }).some(entry => entry.id === 'item-0002')).toBe(false);
    // Library override: omit publishedIds and the same id is eligible again.
    expect(selectNextBatch(entries, [], { max: 5 }).map(entry => entry.id)).toContain('item-0002');
    const manifest = await readManifest();
    const a1 = selectNextBatch(manifest, [], { wave: 'A', max: 25 });
    expect(await batchIdOf(a1)).toBe('rb-de5702452450983345068f40');
    const a1Jobs = a1.map(entry => ({ target: { manifestId: entry.id } }));
    const a2 = selectNextBatch(manifest, a1Jobs, { wave: 'A', max: 25, publishedIds: a1.map(entry => entry.id) });
    expect(a2.map(entry => entry.id)).toEqual(A2_IDS);
    expect(await batchIdOf(a2)).toBe('rb-c61cabe465685a29a02ff753');
    const jobs = [...a1Jobs, ...a2.map(entry => ({ target: { manifestId: entry.id } }))];
    const covered = jobs.map(job => job.target.manifestId);
    const a3 = selectNextBatch(manifest, jobs, { wave: 'A', max: 25 });
    const a3WithPublished = selectNextBatch(manifest, jobs, { wave: 'A', max: 25, publishedIds: covered });
    expect(a3WithPublished.map(entry => entry.id)).toEqual(a3.map(entry => entry.id));
    expect(await batchIdOf(a3WithPublished)).toBe(await batchIdOf(a3));
});
it('ships a validated match table and requires reviewed unique matches or shared-source justification', async () => {
    // The shipped table carries the reviewed entries of the latest completed
    // batch (A1: docs/nutrition/population-batch-a1-import.md). It must always
    // validate, and manifest ids stay unique within an adapter.
    const shipped = await readMatchTable();
    expect(shipped.length).toBeGreaterThan(0);
    expect(new Set(shipped.map(e => e.manifestId + ':' + e.adapter)).size).toBe(shipped.length);
    const raw = JSON.parse(await readFile('scripts/fixtures/nutrition/match-table-mini.json', 'utf8'));
    expect(await validateMatchTable(raw)).toHaveLength(4);
    raw.entries.push({ ...raw.entries[0] });
    await expect(validateMatchTable(raw)).rejects.toThrow('Duplicate');
    raw.entries[4].manifestId = 'other';
    await expect(validateMatchTable(raw)).rejects.toThrow('justification');
});
it('refuses unpinned/mismatched/unlabeled bulk files and caches a pinned synthetic fixture', async () => {
    const root = await dir(), food = JSON.parse(await readFile(fixture, 'utf8')), file = path.join(root, 'bulk.json');
    await writeFile(file, JSON.stringify({ foods: [food] }));
    const pin = { id: 'fixture', release: 'fixture-v1', sha256: null as string | null, fixtureOnly: true };
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('unpinned');
    pin.sha256 = 'sha256:' + '0'.repeat(64);
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('checksum');
    pin.sha256 = 'sha256:' + createHash('sha256').update(await readFile(file)).digest('hex');
    const cache = createMemorySourceCache();
    expect(await indexBulk(file, pin, cache)).toMatchObject({ count: 1, total: 1, skippedRecords: 0 });
    const adapter = createFdcBulkAdapter({ cache, release: pin.release, matches: [] });
    expect((await adapter.fetch(String(food.fdcId))).fdcId).toBe(food.fdcId);
    delete food._fixture;
    await writeFile(file, JSON.stringify({ foods: [food] }));
    pin.sha256 = 'sha256:' + createHash('sha256').update(await readFile(file)).digest('hex');
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('unlabeled');
});
it('indexes a synthetic SRLegacyFoods-shaped release and keeps the pin, label, duplicate, and parser checks', async () => {
    const root = await dir(), file = path.join(root, 'sr-legacy.json');
    const legacy = async (name: string) => ({ ...JSON.parse(await readFile(`scripts/fixtures/nutrition/fdc/${name}`, 'utf8')), dataType: 'SR Legacy' });
    const foods = [await legacy('legume-bulk.json'), await legacy('oil-bulk.json')];
    const write = async (body: unknown) => { await writeFile(file, JSON.stringify(body)); return 'sha256:' + createHash('sha256').update(await readFile(file)).digest('hex'); };
    const pin = { id: 'sr-legacy', release: 'fixture-sr-v1', sha256: await write({ _fixture: 'synthetic; not nutrition data', SRLegacyFoods: foods }), fixtureOnly: true };
    const cache = createMemorySourceCache();
    expect(await indexBulk(file, pin, cache)).toMatchObject({ count: 2, total: 2, skippedRecords: 0 });
    for (const food of foods)
        expect((await cache.get(`fdc_bulk:${pin.release}:${food.fdcId}`))!.data.fdcId).toBe(food.fdcId);
    const adapter = createFdcBulkAdapter({ cache, release: pin.release, matches: [] });
    expect((await adapter.fetch(String(foods[1].fdcId))).dataType).toBe('SR Legacy');
    // The new key does not relax any other check.
    await writeFile(file, JSON.stringify({ _fixture: 'synthetic; not nutrition data', SRLegacyFoods: foods, extra: 1 }));
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('checksum');
    pin.sha256 = await write({ _fixture: 'synthetic; not nutrition data', SRLegacyFoods: [foods[0], foods[0]] });
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('Duplicate');
    pin.sha256 = await write({ SRLegacyFoods: foods.map(food => { const unlabeled = { ...food }; delete unlabeled._fixture; return unlabeled; }) });
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('unlabeled');
    const malformed = JSON.parse(await readFile('scripts/fixtures/nutrition/fdc/malformed-string-amount.json', 'utf8'));
    pin.sha256 = await write({ _fixture: 'synthetic; not nutrition data', SRLegacyFoods: [malformed] });
    await expect(readPinnedBulk(file, pin)).rejects.toThrow();
    pin.sha256 = await write({ _fixture: 'synthetic; not nutrition data', SRLegacyFood: foods });
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('Invalid bulk food array');
});
it('indexes a synthetic SurveyFoods-shaped release and keeps the pin, label, duplicate, and parser checks', async () => {
    const root = await dir(), file = path.join(root, 'fndds.json');
    const survey = async (name: string) => ({ ...JSON.parse(await readFile(`scripts/fixtures/nutrition/fdc/${name}`, 'utf8')), dataType: 'Survey (FNDDS)' });
    const foods = [await survey('legume-bulk.json'), await survey('oil-bulk.json')];
    const write = async (body: unknown) => { await writeFile(file, JSON.stringify(body)); return 'sha256:' + createHash('sha256').update(await readFile(file)).digest('hex'); };
    const pin = { id: 'fndds', release: 'fixture-fndds-v1', sha256: await write({ _fixture: 'synthetic; not nutrition data', SurveyFoods: foods }), fixtureOnly: true };
    const cache = createMemorySourceCache();
    expect(await indexBulk(file, pin, cache)).toMatchObject({ count: 2, total: 2, skippedRecords: 0 });
    for (const food of foods)
        expect((await cache.get(`fdc_bulk:${pin.release}:${food.fdcId}`))!.data.fdcId).toBe(food.fdcId);
    const adapter = createFdcBulkAdapter({ cache, release: pin.release, matches: [] });
    expect((await adapter.fetch(String(foods[1].fdcId))).dataType).toBe('Survey (FNDDS)');
    await writeFile(file, JSON.stringify({ _fixture: 'synthetic; not nutrition data', SurveyFoods: foods, extra: 1 }));
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('checksum');
    pin.sha256 = await write({ _fixture: 'synthetic; not nutrition data', SurveyFoods: [foods[0], foods[0]] });
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('Duplicate');
    pin.sha256 = await write({ SurveyFoods: foods.map(food => { const unlabeled = { ...food }; delete unlabeled._fixture; return unlabeled; }) });
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('unlabeled');
    const malformed = JSON.parse(await readFile('scripts/fixtures/nutrition/fdc/malformed-string-amount.json', 'utf8'));
    pin.sha256 = await write({ _fixture: 'synthetic; not nutrition data', SurveyFoods: [malformed] });
    await expect(readPinnedBulk(file, pin)).rejects.toThrow();
    pin.sha256 = await write({ _fixture: 'synthetic; not nutrition data', SurveyFood: foods });
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('Invalid bulk food array');
});
it('indexes all valid Foundation rows, reports malformed rows, and rejects duplicate IDs', async () => {
    const root = await dir(), file = path.join(root, 'foundation.json');
    const load = async (name: string) => JSON.parse(await readFile(`scripts/fixtures/nutrition/fdc/${name}`, 'utf8'));
    const apple = await load('apple-bulk.json'), oil = await load('oil-bulk.json');
    const invalid = await load('malformed-string-amount.json');
    const write = async (foods: unknown[]) => {
        await writeFile(file, JSON.stringify({ _fixture: 'synthetic', FoundationFoods: foods }));
        return 'sha256:' + createHash('sha256').update(await readFile(file)).digest('hex');
    };
    const pin = { id: 'foundation', release: 'fixture-foundation-v1', sha256: await write([apple, invalid, oil]), fixtureOnly: true };
    const cache = createMemorySourceCache();
    const indexed = await indexBulk(file, pin, cache);
    expect(indexed).toMatchObject({ count: 2, total: 3, skippedRecords: 1, skippedFdcIds: [invalid.fdcId] });
    expect(JSON.stringify(indexed)).not.toContain('invalid-string');
    expect((await cache.get(`fdc_bulk:${pin.release}:${apple.fdcId}`))?.data.fdcId).toBe(apple.fdcId);
    expect((await cache.get(`fdc_bulk:${pin.release}:${oil.fdcId}`))?.data.fdcId).toBe(oil.fdcId);
    expect(await cache.get(`fdc_bulk:${pin.release}:${invalid.fdcId}`)).toBeNull();
    pin.sha256 = await write([apple, apple, oil]);
    await expect(indexBulk(file, pin, createMemorySourceCache())).rejects.toThrow('Duplicate food ID');
    pin.sha256 = 'sha256:' + '0'.repeat(64);
    await expect(indexBulk(file, pin, createMemorySourceCache())).rejects.toThrow('checksum');
});
it('reports an index cache hit for the same dataset checksum and re-indexes when the file changes', async () => {
    const root = await dir(), file = path.join(root, 'bulk.json');
    const food = JSON.parse(await readFile(fixture, 'utf8'));
    const cache = await createFileSourceCache(root);
    const write = async (foods: unknown[]) => {
        await writeFile(file, JSON.stringify({ foods }));
        return 'sha256:' + createHash('sha256').update(await readFile(file)).digest('hex');
    };
    const pin = { id: 'fixture', release: 'fixture-v1', sha256: await write([food]), fixtureOnly: true };
    // An old store has the record and no dataset checksum, so the first index parses.
    await cache.set(`fdc_bulk:${pin.release}:${food.fdcId}`, food);
    const missed = await indexBulk(file, pin, cache);
    expect(missed).toMatchObject({ count: 1, total: 1, skippedRecords: 0, indexCache: 'miss', message: 'indexed' });
    const hit = await indexBulk(file, pin, cache);
    expect(hit.message).toBe('index cache hit');
    expect(hit.indexCache).toBe('hit');
    expect(hit.count).toBe(missed.count);
    expect(hit.total).toBe(missed.total);
    expect(hit.skippedRecords).toBe(missed.skippedRecords);
    // A checksum-only marker from an older parser is not a hit.
    await cache.set(bulkDatasetMarkerKey(pin), {
        datasetSha256: pin.sha256, count: 99, total: 99, skippedRecords: 0, skippedFdcIds: [], failureCategories: {},
    });
    const stale = await indexBulk(file, pin, cache);
    expect(stale.indexCache).toBe('miss');
    expect(stale.message).toBe('indexed');
    expect(stale.count).toBe(1);
    expect(BULK_INDEX_SCHEMA_VERSION).toBe(1);
    const changed = { ...food, fdcId: food.fdcId + 1 };
    pin.sha256 = await write([food, changed]);
    const reindexed = await indexBulk(file, pin, cache);
    expect(reindexed.indexCache).toBe('miss');
    expect(reindexed.message).not.toBe('index cache hit');
    expect(reindexed).toMatchObject({ count: 2, total: 2 });
    expect((await cache.get(`fdc_bulk:${pin.release}:${changed.fdcId}`))?.data.fdcId).toBe(changed.fdcId);
});

it('audits a mixed bulk file per record, value-free, while the strict reader still aborts', async () => {
    const root = await dir(), file = path.join(root, 'mixed.json');
    const load = async (name: string) => JSON.parse(await readFile(`scripts/fixtures/nutrition/fdc/${name}`, 'utf8'));
    const legume = await load('legume-bulk.json'), oil = await load('oil-bulk.json');
    // Sentinels: neither the description nor any nutrient amount may surface in the audit.
    const negative = { ...structuredClone(oil), fdcId: 9900777, description: 'SENTINEL-DESCRIPTION-q7x', foodNutrients: [
        { nutrient: { id: 1008, number: '208', name: 'Energy', unitName: 'kcal' }, amount: 987.654 },
        { nutrient: { id: 1005, number: '205', name: 'Carbohydrate, by difference', unitName: 'g' }, amount: -0.4321 },
    ] };
    const duplicate = { ...structuredClone(legume), description: 'SENTINEL-DUPLICATE-q7x' };
    const write = async (body: unknown) => { await writeFile(file, JSON.stringify(body)); return 'sha256:' + createHash('sha256').update(await readFile(file)).digest('hex'); };
    const pin = { id: 'fixture', release: 'fixture-audit-v1', sha256: await write({ _fixture: 'synthetic; not nutrition data', FoundationFoods: [legume, negative, oil, duplicate] }), fixtureOnly: true };
    const audit = await auditPinnedBulk(file, pin);
    const negativeCategory = 'Non-numeric amount for nutrient N in fdcId N: N';
    expect(audit).toMatchObject({ total: 4, parsedCount: 2, duplicateCount: 1 });
    expect(audit.foods.map(f => f.fdcId)).toEqual([legume.fdcId, oil.fdcId]);
    expect(audit.failures).toEqual([{ fdcId: 9900777, category: negativeCategory }, { fdcId: legume.fdcId, category: 'duplicate_fdc_id' }]);
    expect(audit.failureCategories).toEqual({ [negativeCategory]: 1, duplicate_fdc_id: 1 });
    const json = JSON.stringify({ ...audit, foods: undefined });
    for (const sentinel of ['SENTINEL', 'q7x', '987', '654', '4321'])
        expect(json).not.toContain(sentinel);
    expect(JSON.stringify(audit)).not.toContain('SENTINEL');
    // The strict path is unchanged: the same file still aborts.
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('Non-numeric amount');
    // Checksum enforcement, unpinned refusal, and the top-level shape still throw.
    await writeFile(file, JSON.stringify({ _fixture: 'synthetic; not nutrition data', FoundationFoods: [legume], extra: 1 }));
    await expect(auditPinnedBulk(file, pin)).rejects.toThrow('checksum');
    await expect(auditPinnedBulk(file, { ...pin, sha256: null })).rejects.toThrow('unpinned');
    pin.sha256 = await write({ _fixture: 'synthetic; not nutrition data', FoundationFood: [legume] });
    await expect(auditPinnedBulk(file, pin)).rejects.toThrow('Invalid bulk food array');
    // Unlabeled records are per-record failures under a fixture-only pin (no label rule otherwise),
    // a non-numeric string amount is redacted from its category, and an absent fdcId reports null.
    const unlabeled = { ...structuredClone(oil), fdcId: 9900778 };
    delete unlabeled._fixture;
    const malformed = await load('malformed-string-amount.json');
    const noId = structuredClone(legume);
    delete noId.fdcId;
    pin.sha256 = await write([legume, unlabeled, malformed, noId]);
    const labelled = await auditPinnedBulk(file, pin);
    expect(labelled).toMatchObject({ total: 4, parsedCount: 1, duplicateCount: 0 });
    expect(labelled.failures).toEqual([
        { fdcId: 9900778, category: 'Fixture-only reader refuses unlabeled data' },
        { fdcId: malformed.fdcId, category: 'Non-numeric amount for nutrient N in fdcId N: <redacted>' },
        { fdcId: null, category: 'Invalid or missing fdcId: undefined' },
    ]);
    expect(JSON.stringify(labelled.failures)).not.toContain('invalid-string');
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('unlabeled');
    const open = await auditPinnedBulk(file, { ...pin, fixtureOnly: false });
    expect(open.parsedCount).toBe(2);
    expect(open.foods.map(f => f.fdcId)).toEqual([legume.fdcId, 9900778]);
});
async function twoReleaseFixture() {
    const root = await dir();
    const load = async (name: string) => JSON.parse(await readFile(`scripts/fixtures/nutrition/fdc/${name}`, 'utf8'));
    const apple = await load('apple-bulk.json'), legume = { ...await load('legume-bulk.json'), dataType: 'SR Legacy' };
    // The same fdcId exists in both releases with different descriptions.
    const appleInSr = { ...apple, dataType: 'SR Legacy', description: 'Apples, raw, with skin (SR synthetic)' };
    const pinned = async (name: string, release: string, body: unknown) => {
        const file = path.join(root, name);
        await writeFile(file, JSON.stringify(body));
        return { file, pin: { id: name, release, sha256: 'sha256:' + createHash('sha256').update(await readFile(file)).digest('hex'), fixtureOnly: true } };
    };
    const foundation = await pinned('foundation.json', 'fx-foundation-2026', { _fixture: 'synthetic; not nutrition data', FoundationFoods: [apple] });
    const sr = await pinned('sr.json', 'fx-sr-2018', { _fixture: 'synthetic; not nutrition data', SRLegacyFoods: [legume, appleInSr] });
    const entry = (manifestId: string, food: { fdcId: number; description: string; dataType: string }, release: string) => ({
        manifestId, adapter: 'fdc_bulk' as const, dataType: food.dataType, fdcId: String(food.fdcId), release, description: food.description,
        stateEvidence: 'synthetic', rationale: 'synthetic', reviewer: 'fixture-reviewer', reviewedAt: '2026-11-10', checklistVersion: 1 as const,
    });
    const matches = await validateMatchTable({ schemaVersion: 1, entries: [
        entry('fx-apple', apple, foundation.pin.release),
        entry('fx-legume', legume, sr.pin.release),
        { ...entry('fx-apple-sr', appleInSr, sr.pin.release), sharedJustification: 'synthetic' },
    ] });
    return { apple, legume, appleInSr, foundation, sr, matches };
}
it('stamps every job in a mixed Foundation + SR Legacy batch with its own match release (#63 V2 gap 6)', async () => {
    const { apple, legume, appleInSr, foundation, sr, matches } = await twoReleaseFixture();
    const cache = createMemorySourceCache();
    await indexBulk(foundation.file, foundation.pin, cache);
    await indexBulk(sr.file, sr.pin, cache);
    // One adapter, constructed with the Foundation release as `run --dataset foundation` would.
    const adapter = createFdcBulkAdapter({ cache, release: foundation.pin.release, matches });
    const service = createResearchService({ store: createMemoryResearchStore(), sourceCache: cache, adapters: [adapter] });
    const expected = [
        ['fx-apple', apple, foundation.pin.release, 'Foundation'],
        ['fx-legume', legume, sr.pin.release, 'SR Legacy'],
        ['fx-apple-sr', appleInSr, sr.pin.release, 'SR Legacy'],
    ] as const;
    for (const [manifestId, food, release, dataType] of expected) {
        const job = await service.enqueue({ target: { manifestId, canonicalName: food.description, dims: { state: 'raw' } } });
        const ran = await service.runJob(job.jobId);
        expect(ran.state).toBe('needs_review');
        const source = Object.values(ran.proposal!.revisionDraft!.sources as Record<string, { recordId: string; title: string; version: string; datasetId: string }>)[0];
        // Pre-fix, the SR jobs were stamped with the adapter's Foundation release.
        expect(source).toMatchObject({ recordId: String(food.fdcId), title: food.description, version: release, datasetId: dataType });
        expect(ran.checkpoint!.sourceCacheKeys).toEqual([bulkCacheKey(release, food.fdcId)]);
        expect(ran.attempts.at(-1)).toMatchObject({ release, outcome: 'success' });
        // The fail-closed table check accepts exactly this record at approval and staging.
        expect(() => assertCuratedMatchTable(ran, matches)).not.toThrow();
        expect(() => assertCuratedMatchTable(ran, matches.filter(m => m.manifestId !== manifestId))).toThrow('match table');
    }
});
it('never serves a record indexed under another release and refuses a mis-stamped bulk result (#63 V2 gap 6)', async () => {
    const { apple, foundation, matches } = await twoReleaseFixture();
    // Only Foundation is indexed: the SR-matched job must not fall back to it.
    const cache = createMemorySourceCache();
    await indexBulk(foundation.file, foundation.pin, cache);
    const adapter = createFdcBulkAdapter({ cache, release: foundation.pin.release, matches });
    const service = createResearchService({ store: createMemoryResearchStore(), sourceCache: cache, adapters: [adapter] });
    const srJob = await service.enqueue({ target: { manifestId: 'fx-apple-sr', dims: { state: 'raw' } } });
    const blocked = await service.runJob(srJob.jobId);
    expect(blocked.state).toBe('blocked');
    expect(blocked.blocked).toMatchObject({ code: 'source_permanent_error', needs: 'Pinned bulk record not indexed for release fx-sr-2018' });
    expect(apple.fdcId).toBe(Number(matches.find(m => m.manifestId === 'fx-apple-sr')!.fdcId));
    // An adapter that ignores the job's release (the pre-fix behavior) is refused, not mis-stamped.
    const stale = { ...adapter, toSourceResult: (raw: unknown) => parseFdcFood(raw, { release: foundation.pin.release }) };
    const both = createMemorySourceCache();
    await cache.get(bulkCacheKey(foundation.pin.release, apple.fdcId)).then(row => both.set(bulkCacheKey('fx-sr-2018', apple.fdcId), row!.data));
    const guarded = createResearchService({ store: createMemoryResearchStore(), sourceCache: both, adapters: [stale] });
    const job = await guarded.enqueue({ target: { manifestId: 'fx-apple-sr', dims: { state: 'raw' } } });
    const refused = await guarded.runJob(job.jobId);
    expect(refused.state).toBe('blocked');
    expect(refused.blocked).toMatchObject({ code: 'source_malformed', needs: 'Source result release fx-foundation-2026 differs from the matched release fx-sr-2018' });
});
it('plans a mixed-release batch without claiming a single release (#63 V2 gap 7)', async () => {
    const { matches } = await twoReleaseFixture();
    expect(planReleaseFor(['fx-apple', 'fx-legume'], matches)).toBe('fx-foundation-2026+fx-sr-2018');
    expect(planReleaseFor(['fx-legume', 'fx-apple'], matches)).toBe('fx-foundation-2026+fx-sr-2018');
    expect(planReleaseFor(['fx-legume', 'fx-apple-sr'], matches)).toBe('fx-sr-2018');
    expect(planReleaseFor(['no-entry'], matches)).toBe('unconfigured');
    expect(planReleaseFor(['fx-legume', 'no-entry'], matches, 'fx-sr-2018')).toBe('fx-sr-2018');
    expect(planReleaseFor(['no-entry'], matches, 'fx-sr-2018')).toBe('fx-sr-2018');
    expect(() => planReleaseFor(['fx-apple', 'fx-legume'], matches, 'fx-sr-2018')).toThrow('conflicts with reviewed match release(s) fx-foundation-2026');
});
it('pins the Foundation, SR Legacy, and FNDDS bulk releases in the exact format readPinnedBytes demands', async () => {
    const pinFormat = /^sha256:[a-f0-9]{64}$/;
    const byId = Object.fromEntries(RESEARCH_CONFIG.datasets.map(d => [d.id, d]));
    expect(Object.keys(byId).sort()).toEqual(['fndds', 'foundation', 'sr-legacy']);
    expect(byId.foundation).toMatchObject({ dataType: 'Foundation', release: '2026-10-29', fixtureOnly: false, fileName: 'FoodData_Central_foundation_food_json_2026-10-29.json' });
    expect(byId['sr-legacy']).toMatchObject({ dataType: 'SR Legacy', release: '2018-04', fixtureOnly: false, fileName: 'FoodData_Central_sr_legacy_food_json_2018-04.json' });
    expect(byId.fndds).toMatchObject({ dataType: 'Survey (FNDDS)', release: '2024-10-31', fixtureOnly: false, fileName: 'surveyDownload.json', downloadUrl: 'https://fdc.nal.usda.gov/fdc-datasets/FoodData_Central_survey_food_json_2024-10-31.zip' });
    for (const d of RESEARCH_CONFIG.datasets) {
        expect(d.sha256).toMatch(pinFormat);
        expect(d.archiveSha256).toMatch(pinFormat);
        expect(d.archiveSha256).not.toBe(d.sha256);
        if (d.id !== 'fndds')
            expect(d.downloadUrl).toBe(`https://fdc.nal.usda.gov/fdc-datasets/${d.fileName.replace(/\.json$/, '.zip')}`);
    }
    // A wrong file never passes the live pin, and no API key lives in configuration.
    const root = await dir(), file = path.join(root, 'not-the-release.json');
    await writeFile(file, JSON.stringify({ SRLegacyFoods: [] }));
    await expect(readPinnedBulk(file, byId['sr-legacy'])).rejects.toThrow('checksum');
    expect(JSON.stringify(RESEARCH_CONFIG)).not.toMatch(/api[_-]?key|FDC_API_KEY/i);
});
it('uses atomic file CAS, group validation, persistent source checksums and active locks', async () => {
    const root = await dir(), store = await createFileResearchStore(root), job = await createResearchJob({ target: { manifestId: 'synthetic', dims: { state: 'raw' } } });
    await store.save(job, { expectedVersion: 0 });
    await expect(store.save({ ...job, version: 2 }, { expectedVersion: 0 })).rejects.toThrow('Compare-and-swap');
    expect((await store.get(job.jobId))!.version).toBe(1);
    const second = await createResearchJob({ target: { manifestId: 'second' } });
    await expect(store.saveMany!([{ job: { ...job, version: 2 }, expectedVersion: 1 }, { job: second, expectedVersion: 5 }])).rejects.toThrow('Compare-and-swap');
    expect(await store.get(second.jobId)).toBeNull();
    expect((await store.get(job.jobId))!.version).toBe(1);
    const cache = await createFileSourceCache(root), fetch = vi.fn(async () => ({ synthetic: true }));
    await cache.getOrFetch('fixture', fetch);
    await (await createFileSourceCache(root)).getOrFetch('fixture', fetch);
    expect(fetch).toHaveBeenCalledOnce();
    const sources = path.join(root, 'sources'), [name] = await readdir(sources);
    await writeFile(path.join(sources, name), JSON.stringify({ data: { changed: true }, checksum: 'sha256:' + '0'.repeat(64) }));
    await expect(cache.get('fixture')).rejects.toThrow('checksum');
    await writeFile(path.join(root, '.lock'), JSON.stringify({ pid: process.pid }));
    await expect(store.save({ ...job, version: 2 })).rejects.toThrow('locked');
});
it('rejects public paths including symlink aliases before creating files', async () => {
    await expect(assertLocalPath('public/research-out')).rejects.toThrow('outside public');
    const root = await dir();
    await symlink(path.resolve('public'), path.join(root, 'alias'));
    await expect(createFileResearchStore(path.join(root, 'alias', 'nested'))).rejects.toThrow('outside public');
});
it('aggregates every pass for a manifest id and keeps an approved profile beside a later blocked pass', () => {
    const entry = (id: string) => ({ id, name: id, category: 'fruit', kind: 'generic', state: 'raw', priority: 1, sourceStrategy: 'usda-first', status: 'queued' as const });
    const job = (id: string, state: 'approved' | 'blocked', quality: Record<string, { status: string; qualifier?: string }>) => ({
        scope: 'curated' as const,
        state,
        target: { manifestId: id, targetKind: 'catalog' as const, dims: { state: 'raw' as const } },
        attempts: [{ attemptId: 'a', adapter: 'manual', outcome: state === 'blocked' ? 'blocked' as const : 'success' as const, timestamp: '2026-11-06' }],
        requests: [],
        blocked: state === 'blocked' ? { code: 'match_not_found', needs: 'iodine source' } : null,
        proposal: { revisionDraft: { nutrientMeta: { quality } } },
    });
    const approved = job('apple', 'approved', { protein: { status: 'measured' }, iodine: { status: 'unknown', qualifier: 'gap:not_reported_by_source' } });
    const later = job('apple', 'blocked', { protein: { status: 'unknown', qualifier: 'gap:not_requested' }, iodine: { status: 'unknown', qualifier: 'gap:not_reported_by_source' } });
    const pear = job('pear', 'blocked', { protein: { status: 'unknown', qualifier: 'gap:not_reported_by_source' } });
    const report = coverageReport([entry('apple'), entry('pear')], [approved, later, pear] as unknown as ResearchJob[]);
    expect(report.json.groups.all.approved).toBe(1);
    expect(report.json.groups.all.blocked).toBe(1);
    expect(report.json.groups.all.remaining).toBe(1);
    expect(report.json.blocked.map(row => row.id)).toEqual(['pear']);
    expect(report.json.nutrients.protein.measured).toBe(1);
    expect(report.json.nutrients.protein.unknown).toBe(1);
    expect(report.json.nutrients.iodine.unknown).toBe(1);
    expect(report.markdown).toContain('1/2 approved');
    expect(report.markdown).not.toContain('apple: match_not_found');
});
it('serializes concurrent writers with CAS and never reports private jobs in public coverage', async () => {
    const root = await dir(), store = await createFileResearchStore(root), j = await createResearchJob({ target: { manifestId: 'synthetic' } });
    await store.save(j);
    const outcomes = await Promise.allSettled([store.save({ ...j, version: 2 }, { expectedVersion: 1 }), store.save({ ...j, version: 2 }, { expectedVersion: 1 })]);
    expect(outcomes.filter(r => r.status === 'fulfilled')).toHaveLength(1);
    const privateJob = { ...j, scope: 'private' as const, ownerUid: 'secret' };
    const report = coverageReport(await readManifest(), [privateJob]);
    expect(JSON.stringify(report)).not.toContain('secret');
    expect(report.json.groups.all.total).toBe(1114);
});
it('does not import the operator-only API adapter from app/public', async () => {
    const walk = async (p: string): Promise<string[]> => { const list = await readdir(p, { withFileTypes: true }); const nested = await Promise.all(list.filter(e => e.name !== 'node_modules').map(e => e.isDirectory() ? walk(path.join(p, e.name)) : /\.[jt]sx?$/.test(e.name) ? [path.join(p, e.name)] : [])); return nested.flat(); };
    for (const file of [...await walk('app'), ...await walk('public/shared'), ...await walk('public/tools/CalorieTracker/services')])
        expect(await readFile(file, 'utf8')).not.toMatch(/from\s+['"][^'"]*fdcApiAdapter/);
});
it.each(['neither', 'first', 'second', 'both'])('checks shared FDC records across bulk/API transports with %s justifications', async which => {
    const raw = JSON.parse(await readFile('scripts/fixtures/nutrition/match-table-mini.json', 'utf8'));
    const first = { ...raw.entries[0] }, second = { ...first, manifestId: 'other-identity', adapter: 'fdc_api' };
    if (which === 'first' || which === 'both') first.sharedJustification = 'Reviewed shared record';
    if (which === 'second' || which === 'both') second.sharedJustification = 'Reviewed shared record';
    const table = { schemaVersion: 1, entries: [first, second] };
    if (which === 'both') expect(await validateMatchTable(table)).toHaveLength(2);
    else await expect(validateMatchTable(table)).rejects.toThrow('Shared FDC record requires justification');
    // A distinct release is separate evidence.
    second.release += '-next';
    expect(await validateMatchTable(table)).toHaveLength(2);
});
