// #79 V5 follow-up: UI wiring regression tests. The chained domain tests call the shared
// library with explicit arguments; the 2026-12-02 live beta run showed the DOM handlers in
// ui/library.js and ui/importWorkspace.js supplying different arguments than the domain
// tests, which hid three defects: import candidate confirmation threw (run is not defined),
// a brand-new profile save was refused (base_revision_required), and a curated override
// save was refused (basis_required). These tests drive the real handlers through a minimal
// DOM with the same values the page supplies. Stores and the catalog are in-memory fakes;
// the write flags are mocked on inside this file only, never in shipped code.
import { beforeEach, describe, expect, it, vi } from 'vitest';

const harness = vi.hoisted(() => ({ store: null, mealStore: null, catalog: null }));

vi.mock('../../../shared/nutrition/capabilities.js', async (importOriginal) => {
    const actual = await importOriginal();
    return { ...actual, INGREDIENT_STORE_WRITES_ENABLED: true, MEAL_STORE_WRITES_ENABLED: true };
});
vi.mock('../services/ingredientStore.js', () => ({ getIngredientStore: async () => harness.store }));
vi.mock('../services/mealStore.js', () => ({ getMealStore: async () => harness.mealStore }));
vi.mock('../../../shared/nutrition/ingredientCatalog.js', () => ({ createCuratedCatalogSource: () => harness.catalog }));
vi.mock('../../../shared/nutrition/profileCache.js', () => ({
    openProfileCache: async () => ({
        getRevision: async () => ({ status: 'missing' }), putRevision: async () => { },
        getConversions: async () => [], getHead: async () => ({ status: 'missing' }),
        putHead: async () => { }, putConversion: async () => { }, close: async () => { },
    }),
}));
vi.mock('./dashboard.js', () => ({ activateTab: () => { } }));

import { createIngredientStore } from '../../../shared/nutrition/ingredientStore.js';
import { createMealStore } from '../../../shared/nutrition/mealStore.js';
import { emptyStagedRecord } from '../../../shared/nutrition/nutrientRegistry.js';
import { commitLibraryEdit, stageLibraryEdit } from '../../../shared/nutrition/library.js';
import { buildRevisionDraft } from '../../../shared/nutrition/ingredientProfile.js';
import { fakePort, fixture } from '../nutrition/ingredientFixtures.js';
import { responseFor } from '../nutrition/researchPacketFixtures.js';

// --- Minimal DOM covering only the surface the two wiring modules use. ---
class FakeElement {
    constructor(tag = 'div', id = '') {
        this.tagName = String(tag).toUpperCase();
        this.id = id;
        this.children = [];
        this.parent = null;
        this.listeners = {};
        this.dataset = {};
        this.value = '';
        this.disabled = false;
        this.hidden = false;
        this.className = '';
        this._text = '';
        const classes = new Set();
        this.classList = {
            add: (...names) => names.forEach(name => classes.add(name)),
            remove: (...names) => names.forEach(name => classes.delete(name)),
            toggle: (name, force) => { const on = force ?? !classes.has(name); if (on) classes.add(name); else classes.delete(name); return on; },
            contains: name => classes.has(name),
        };
    }
    get textContent() { return this._text + this.children.map(child => child.textContent).join(''); }
    set textContent(value) { this._text = String(value ?? ''); this.children = []; }
    get innerText() { return this.textContent; }
    set innerText(value) { this.textContent = value; }
    append(...kids) { for (const kid of kids) { if (kid instanceof FakeElement) { kid.parent = this; this.children.push(kid); } else this._text += String(kid); } }
    appendChild(kid) { this.append(kid); return kid; }
    replaceChildren(...kids) { this.children = []; this._text = ''; this.append(...kids); }
    remove() { if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this); this.parent = null; }
    addEventListener(type, fn) { (this.listeners[type] ||= []).push(fn); }
    async click() { for (const fn of this.listeners.click || []) await fn({ preventDefault() { } }); }
    querySelectorAll(selector) {
        const wanted = selector.toUpperCase();
        const found = [];
        const walk = node => { for (const child of node.children) { if (child.tagName === wanted) found.push(child); walk(child); } };
        walk(this);
        return found;
    }
    querySelector(selector) { return this.querySelectorAll(selector)[0] || null; }
    focus() { }
    select() { }
}

const LIBRARY_IDS = ['library-query', 'library-filter', 'library-search', 'library-more', 'library-review', 'library-research', 'library-apply', 'library-save', 'library-message', 'library-output', 'library-response', 'library-copy'];
const IMPORT_IDS = ['tab-btn-import', 'tab-import', 'import-kind', 'import-text', 'import-run', 'import-match', 'import-lookup', 'import-packet', 'import-apply', 'import-review', 'import-export', 'import-cancel', 'import-response', 'import-copy', 'import-stage', 'import-message', 'import-output', 'import-capability', 'import-instructions', 'import-return-today'];

let elements;
function installDom() {
    elements = new Map();
    const body = new FakeElement('body', 'body');
    const documentStub = {
        body,
        getElementById: id => {
            if (!elements.has(id)) elements.set(id, new FakeElement('div', id));
            return elements.get(id);
        },
        createElement: tag => new FakeElement(tag),
        addEventListener: () => { },
    };
    globalThis.document = documentStub;
    globalThis.window = globalThis;
    const backing = new Map();
    globalThis.localStorage = {
        getItem: key => backing.get(key) ?? null,
        setItem: (key, value) => backing.set(key, String(value)),
        removeItem: key => backing.delete(key),
    };
    for (const id of [...LIBRARY_IDS, ...IMPORT_IDS]) documentStub.getElementById(id);
}

const el = id => elements.get(id);
const buttonWithText = (root, prefix) => root.querySelectorAll('button').find(button => button.textContent.startsWith(prefix)) || null;

function parsePacket(text) {
    const match = String(text).match(/```json\s*([\s\S]*?)```/);
    if (!match) throw new Error('No JSON block in the copied packet');
    return JSON.parse(match[1]);
}

function withMeasured(response, values) {
    const result = response.results[0];
    for (const [field, value] of Object.entries(values)) {
        if (result.nutrients[field]) result.nutrients[field] = { value, unit: result.nutrients[field].unit, status: 'measured', sourceIds: ['s1'] };
    }
    result.unresolved = (result.unresolved || []).filter(entry => !(entry.field in values));
    return response;
}

async function createAdzukiOverride() {
    const LABEL = { type: 'label', title: 'Synthetic pack label', version: 'pack-2026-03', publishedAt: '2026-03-01', accessedAt: '2026-11-10' };
    const staged = stageLibraryEdit({ scope: 'private', ownerUid: 'owner', viewerUid: 'owner', base: harness.curated.revision, patch: { nutrients: { choline: 55 }, source: LABEL } });
    const created = await commitLibraryEdit({
        store: harness.store, staged, base: harness.curated.revision,
        create: {
            identity: { canonicalName: 'Adzuki bean', category: 'legumes', kind: 'generic' },
            variant: { dims: { state: 'dry' }, overrides: { catalogId: 'nutrition-curated', variantId: 'adzuki-bean-dry', revision: 1 } },
            basedOn: harness.curated.ref, confirmNew: true,
        },
    });
    if (!created.ok) throw new Error('override create failed: ' + JSON.stringify(created));
    return created;
}

const adzukiList = state => JSON.stringify({
    kind: 'nutrition.ingredientList', schemaVersion: 1, registryVersion: 2,
    meal: { title: 'Beta bowl', kind: 'single_portion', servings: { count: 1 } },
    ingredients: [{ lineId: 'adzuki', name: 'Adzuki bean', quantity: { g: 100, basis: 'measured' }, variant: { state } }],
});

let port;
beforeEach(async () => {
    vi.resetModules();
    installDom();
    // A synthetic curated Adzuki bean profile (protein measured, most fields missing),
    // served by a fake catalog source with the real catalog interface.
    const base = await fixture(12);
    const draft = await buildRevisionDraft({
        ...base.input, identityId: 'adzuki-bean-dry', variantId: 'adzuki-bean-dry',
        sources: { catalog: { type: 'curated_catalog', title: 'Synthetic curated release', version: 'cur-1' } },
        fieldProvenance: { protein: { sourceKey: 'catalog' } },
    });
    const revision = { ...draft, revision: 1, revisionId: 'adzuki-bean-dry~r1' };
    const ref = { refVersion: 1, scope: 'curated', namespace: 'catalog:nutrition-curated', identityId: 'adzuki-bean-dry', variantId: 'adzuki-bean-dry', revision: 1, revisionId: 'adzuki-bean-dry~r1', contentHash: draft.contentHash };
    const row = { canonicalName: 'Adzuki bean', category: 'legumes', kind: 'generic', aliases: [{ kind: 'name', text: 'Adzuki bean' }], variantId: 'adzuki-bean-dry', identityId: 'adzuki-bean-dry', dims: { state: 'dry' }, ref };
    harness.curated = { revision, ref };
    harness.catalog = {
        open: async () => ({}),
        search: async query => ({ items: String(query || '').toLowerCase().includes('adzuki') ? [row] : [], cursor: null }),
        getVariant: async id => id === 'adzuki-bean-dry' ? { headRevision: 1, headRevisionId: ref.revisionId, headContentHash: ref.contentHash } : null,
        getRevision: async id => id === 'adzuki-bean-dry' ? structuredClone(revision) : null,
        getConversions: async () => [],
        stats: () => ({ profileCount: 1 }),
    };
    port = fakePort();
    harness.store = createIngredientStore({
        port, namespace: 'default-app-id', ownerUid: 'owner', catalog: harness.catalog,
        cache: {
            getRevision: async () => ({ status: 'missing' }), putRevision: async () => { }, putConversion: async () => { },
            getConversions: async () => [], getHead: async () => ({ status: 'missing' }), putHead: async () => { },
            putPendingSave: async () => { }, deletePendingSave: async () => { }, listPendingSaves: async () => [], close: async () => { },
        },
    });
    harness.mealStore = { saveMealRecord: async () => ({ ok: true }) };
});

describe('Import Workspace wiring', () => {
    it('confirms a match candidate through the rendered button and calculates the line', async () => {
        const { wireImportWorkspace } = await import('./importWorkspace.js');
        wireImportWorkspace(() => 'owner');
        await el('tab-btn-import').click();
        el('import-kind').value = 'ingredient_list';
        el('import-text').value = JSON.stringify({
            kind: 'nutrition.ingredientList', schemaVersion: 1, registryVersion: 2,
            meal: { title: 'Beta bowl', kind: 'single_portion', servings: { count: 1 } },
            ingredients: [{ lineId: 'adzuki', name: 'Adzuki bean', quantity: { g: 100, basis: 'measured' }, variant: { state: 'dry' } }],
        });
        await el('import-run').click();
        await el('import-match').click();
        expect(el('import-output').textContent).toContain('needs_confirmation');
        const confirm = buttonWithText(el('import-output'), 'Use Adzuki bean');
        expect(confirm, 'a candidate confirmation button is rendered').toBeTruthy();
        expect(confirm.textContent).toBe('Use Adzuki bean, dry');
        await confirm.click();
        expect(buttonWithText(el('import-output'), 'Use Adzuki bean')).toBeNull();
        await el('import-review').click();
        expect(el('import-output').textContent).toContain('Calculated:');
        expect(el('import-output').textContent).toContain('protein 12');
    });

    it('resolves a curated match to the user override, labels it, and pins it in the saved meal', async () => {
        // The live step 4 finding: the override existed in the store, but the import path
        // resolved the curated revision, so the meal calculated without the override's
        // choline and pinned the curated ref. Create the override the domain way first.
        const LABEL = { type: 'label', title: 'Synthetic pack label', version: 'pack-2026-03', publishedAt: '2026-03-01', accessedAt: '2026-11-10' };
        const staged = stageLibraryEdit({ scope: 'private', ownerUid: 'owner', viewerUid: 'owner', base: harness.curated.revision, patch: { nutrients: { choline: 55 }, source: LABEL } });
        const created = await commitLibraryEdit({
            store: harness.store, staged, base: harness.curated.revision,
            create: {
                identity: { canonicalName: 'Adzuki bean', category: 'legumes', kind: 'generic' },
                variant: { dims: { state: 'dry' }, overrides: { catalogId: 'nutrition-curated', variantId: 'adzuki-bean-dry', revision: 1 } },
                basedOn: harness.curated.ref, confirmNew: true,
            },
        });
        expect(created.ok, JSON.stringify(created)).toBe(true);
        expect(created.ref.variantId).toMatch(/^ov-/);
        const pending = new Map();
        harness.mealStore = createMealStore({
            port, namespace: 'default-app-id', ownerUid: 'owner',
            cache: {
                getRevision: async () => ({ status: 'missing' }), putRevision: async () => { }, putConversion: async () => { }, getConversions: async () => [],
                getHead: async () => ({ status: 'missing' }), putHead: async () => { },
                putPendingSave: async d => pending.set(d.idempotencyKey, d), deletePendingSave: async k => pending.delete(k), listPendingSaves: async () => [...pending.values()], close: async () => { },
            },
        });
        const { wireImportWorkspace } = await import('./importWorkspace.js');
        wireImportWorkspace(() => 'owner');
        await el('tab-btn-import').click();
        el('import-kind').value = 'ingredient_list';
        el('import-text').value = JSON.stringify({
            kind: 'nutrition.ingredientList', schemaVersion: 1, registryVersion: 2,
            meal: { title: 'Beta bowl', kind: 'single_portion', servings: { count: 1 } },
            ingredients: [{ lineId: 'adzuki', name: 'Adzuki bean', quantity: { g: 100, basis: 'measured' }, variant: { state: 'dry' } }],
        });
        await el('import-run').click();
        await el('import-match').click();
        const confirm = buttonWithText(el('import-output'), 'Use Adzuki bean, dry (your override)');
        expect(confirm, 'the candidate is labeled as the user override').toBeTruthy();
        expect(confirm.textContent).toBe('Use Adzuki bean, dry (your override)');
        await confirm.click();
        await el('import-review').click();
        expect(el('import-output').textContent).toContain('choline 55');
        await el('import-export').click();
        expect(el('import-output').textContent).toContain('Saved meal. This meal was not logged to the diary.');
        const versionPath = [...port.docs.keys()].find(path => path.includes('mealRecordVersions'));
        expect(versionPath, 'a meal version was written').toBeTruthy();
        const version = port.docs.get(versionPath);
        const adzuki = version.lines.find(line => line.lineId === 'adzuki');
        expect(adzuki.profile).toEqual({ kind: 'ingredient', ref: created.ref });
        expect(version.calculated.nutrients.choline.value).toBe(55);
        expect([...port.docs.keys()].some(path => path.includes('dailyEntries') || path.includes('foodItems'))).toBe(false);
    });

    it('keeps the curated candidate when the override revision cannot be resolved', async () => {
        const created = await createAdzukiOverride();
        // A corrupt override: the variant head remains, its revision document is gone, so
        // resolving the effective profile reports the override ref with no revision.
        const revisionPath = [...port.docs.keys()].find(path => path.includes('ingredientRevisions/' + created.ref.variantId));
        expect(revisionPath, 'the override revision was written').toBeTruthy();
        port.docs.delete(revisionPath);
        const { wireImportWorkspace } = await import('./importWorkspace.js');
        wireImportWorkspace(() => 'owner');
        await el('tab-btn-import').click();
        el('import-kind').value = 'ingredient_list';
        el('import-text').value = adzukiList('dry');
        await el('import-run').click();
        await el('import-match').click();
        const confirm = buttonWithText(el('import-output'), 'Use Adzuki bean');
        expect(confirm, 'the curated candidate is still offered').toBeTruthy();
        expect(confirm.textContent).toBe('Use Adzuki bean, dry');
        await confirm.click();
        await el('import-review').click();
        expect(el('import-output').textContent).toContain('protein 12');
        expect(el('import-output').textContent).not.toContain('choline');
    });

    it('labels a conflicting override candidate as the user override', async () => {
        await createAdzukiOverride();
        const { wireImportWorkspace } = await import('./importWorkspace.js');
        wireImportWorkspace(() => 'owner');
        await el('tab-btn-import').click();
        el('import-kind').value = 'ingredient_list';
        el('import-text').value = adzukiList('cooked');
        await el('import-run').click();
        await el('import-match').click();
        const confirm = buttonWithText(el('import-output'), 'Confirm conflict: Adzuki bean, cooked (your override)');
        expect(confirm, 'the conflict button names the override').toBeTruthy();
        expect(confirm.textContent).toBe('Confirm conflict: Adzuki bean, cooked (your override)');
    });

    it('shows every calculated nutrient on the review screen, formatted for people', async () => {
        // Step 5 finding: the review summary printed only the first 8 nutrients, so
        // choline and iron were saved but invisible, values rendered as raw floats,
        // and the review lines showed raw codes. A rich curated profile plus the
        // override's choline puts 10 known nutrients in the calculation.
        const stagedRecord = emptyStagedRecord();
        const values = { calories: 329, protein: 19.9, carbs: 63, fat: 0.53, fiber: 12.7, potassium: 1250, magnesium: 127, sodium: 5, iron: 4.98 };
        const provenance = {};
        for (const [field, value] of Object.entries(values)) {
            stagedRecord.values[field] = value;
            stagedRecord.quality[field] = { status: 'measured' };
            provenance[field] = { sourceKey: 'catalog' };
        }
        const richDraft = await buildRevisionDraft({
            identityId: 'adzuki-bean-dry', variantId: 'adzuki-bean-dry', stagedRecord,
            basis: { kind: 'per_100g_edible', state: 'raw' }, fieldProvenance: provenance,
            sources: { catalog: { type: 'curated_catalog', title: 'Synthetic curated release', version: 'cur-1' } },
        });
        const richRevision = { ...richDraft, revision: 1, revisionId: 'adzuki-bean-dry~r1' };
        const richRef = { refVersion: 1, scope: 'curated', namespace: 'catalog:nutrition-curated', identityId: 'adzuki-bean-dry', variantId: 'adzuki-bean-dry', revision: 1, revisionId: 'adzuki-bean-dry~r1', contentHash: richDraft.contentHash };
        const richRow = { canonicalName: 'Adzuki bean', category: 'legumes', kind: 'generic', aliases: [{ kind: 'name', text: 'Adzuki bean' }], variantId: 'adzuki-bean-dry', identityId: 'adzuki-bean-dry', dims: { state: 'dry' }, ref: richRef };
        harness.curated = { revision: richRevision, ref: richRef };
        harness.catalog = {
            open: async () => ({}),
            search: async query => ({ items: String(query || '').toLowerCase().includes('adzuki') ? [richRow] : [], cursor: null }),
            getVariant: async id => id === 'adzuki-bean-dry' ? { headRevision: 1, headRevisionId: richRef.revisionId, headContentHash: richRef.contentHash } : null,
            getRevision: async id => id === 'adzuki-bean-dry' ? structuredClone(richRevision) : null,
            getConversions: async () => [],
            stats: () => ({ profileCount: 1 }),
        };
        await createAdzukiOverride();
        const { wireImportWorkspace } = await import('./importWorkspace.js');
        wireImportWorkspace(() => 'owner');
        await el('tab-btn-import').click();
        el('import-kind').value = 'ingredient_list';
        el('import-text').value = JSON.stringify({
            kind: 'nutrition.ingredientList', schemaVersion: 1, registryVersion: 2,
            meal: { title: 'Beta bowl', kind: 'single_portion', servings: { count: 1 } },
            ingredients: [{ lineId: 'adzuki', name: 'Adzuki bean', quantity: { g: 300, basis: 'measured' }, variant: { state: 'dry' } }],
        });
        await el('import-run').click();
        await el('import-match').click();
        const confirm = buttonWithText(el('import-output'), 'Use Adzuki bean, dry (your override)');
        expect(confirm, 'the override candidate is offered').toBeTruthy();
        await confirm.click();
        await el('import-review').click();
        const out = el('import-output').textContent;
        expect(out).toContain('choline 165');
        expect(out).toContain('iron 14.94');
        expect(out).toContain('fat 1.59');
        expect(out).not.toMatch(/\d\.\d{5,}/);
        expect(out).toContain('some fields missing');
        expect(out).toContain('matched');
        expect(out).not.toContain('missing_fields');
        expect(out).not.toContain('assistant');
        expect(el('import-export').textContent).toBe('Save meal');
    });
});

describe('Library wiring', () => {
    it('shows the user override as its own library row next to the curated original', async () => {
        // Step 5 finding: the Library search showed one curated row and no sign the
        // user had an override, because the override hangs off the curated identity
        // and the private search never surfaces it.
        await createAdzukiOverride();
        const { wireLibrary } = await import('./library.js');
        wireLibrary(() => 'owner');
        el('library-query').value = 'Adzuki bean';
        await el('library-search').click();
        const out = el('library-output').textContent;
        expect(out).toContain('Adzuki bean · curated · adzuki-bean-dry');
        expect(out).toMatch(/Adzuki bean \(your override\) · private · ov-[a-z0-9]+/);
        expect(el('library-message').textContent).toBe('2 results');
    });

    it('saves a brand-new researched profile to the private library', async () => {
        const { wireLibrary } = await import('./library.js');
        wireLibrary(() => 'owner');
        el('library-query').value = 'Synthetic grain';
        await el('library-research').click();
        const request = parsePacket(el('library-copy').value);
        const response = withMeasured(responseFor(request), { calories: 350, protein: 12, carbs: 70, fat: 2 });
        el('library-response').value = JSON.stringify(response);
        await el('library-apply').click();
        expect(el('library-message').textContent).toContain('Response staged');
        await el('library-save').click();
        expect(el('library-message').textContent).toContain('Saved revision 1 to your private library');
        expect([...port.docs.keys()].some(path => path.includes('ingredientVariants'))).toBe(true);
    });

    it('saves a brand-new profile with the variant and basis state the research reported', async () => {
        const { wireLibrary } = await import('./library.js');
        wireLibrary(() => 'owner');
        el('library-query').value = 'Synthetic grain';
        await el('library-research').click();
        const request = parsePacket(el('library-copy').value);
        const response = withMeasured(responseFor(request), { calories: 350, protein: 12, carbs: 70, fat: 2 });
        response.results[0].identityMatch.state = 'cooked';
        el('library-response').value = JSON.stringify(response);
        await el('library-apply').click();
        await el('library-save').click();
        expect(el('library-message').textContent).toContain('Saved revision 1 to your private library');
        const variantDoc = [...port.docs.values()].find(doc => doc && doc.dims);
        expect(variantDoc, 'a variant document was written').toBeTruthy();
        expect(variantDoc.dims.state).toBe('cooked');
        const revisionDoc = [...port.docs.values()].find(doc => doc && doc.basis);
        expect(revisionDoc, 'a revision document was written').toBeTruthy();
        expect(revisionDoc.basis.state).toBe('cooked');
    });

    it('saves a private override of a curated profile with the curated revision as its basis', async () => {
        const { wireLibrary } = await import('./library.js');
        wireLibrary(() => 'owner');
        el('library-query').value = 'Adzuki bean';
        await el('library-search').click();
        const select = buttonWithText(el('library-output'), 'Select Adzuki bean');
        expect(select, 'the curated profile is listed').toBeTruthy();
        await select.click();
        await el('library-review').click();
        await el('library-research').click();
        const request = parsePacket(el('library-copy').value);
        const field = request.targets[0].requestedFields[0];
        expect(field, 'the review packet requests at least one missing field').toBeTruthy();
        const response = withMeasured(responseFor(request), { [field]: 1 });
        el('library-response').value = JSON.stringify(response);
        await el('library-apply').click();
        expect(el('library-message').textContent).toContain('Response staged');
        await el('library-save').click();
        expect(el('library-message').textContent).toContain('Saved revision 1 to your private library');
        const variantPaths = [...port.docs.keys()].filter(path => path.includes('ingredientVariants/ov-'));
        expect(variantPaths.length, 'an override variant document was written').toBe(1);
        const revisionDoc = [...port.docs.values()].find(doc => doc && doc.basedOn && doc.basedOn.variantId === 'adzuki-bean-dry');
        expect(revisionDoc, 'the override revision points back at the curated variant').toBeTruthy();
    });
});
