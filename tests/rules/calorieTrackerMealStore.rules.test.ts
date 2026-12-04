import { afterAll, beforeAll, beforeEach, describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { assertFails, assertSucceeds, initializeTestEnvironment, type RulesTestEnvironment } from '@firebase/rules-unit-testing';
import { doc, setDoc, getDoc, updateDoc, deleteDoc, runTransaction, serverTimestamp, Timestamp, type Firestore } from 'firebase/firestore';
let env: RulesTestEnvironment;
const uid = 'meal-owner', ml = 'ml-' + 'a'.repeat(20), hash1 = 'sha256:' + 'b'.repeat(64), hash2 = 'sha256:' + 'c'.repeat(64);
const prefix = `artifacts/default-app-id/users/${uid}`;
const path = (collection: string, id: string) => `${prefix}/${collection}/${id}`;
const stamp = () => serverTimestamp();
const version = (n = 1, changes: Record<string, unknown> = {}) => ({
    kind: 'nutrition.mealRecord', schemaVersion: 1, snapshotVersion: 1, ownerUid: uid, mealId: ml, title: 'Test bowl',
    meal: { kind: null, servings: null, yield: null },
    lines: [{ lineId: 'l1', name: 'Grain', counted: true }],
    graph: { nestedMealIds: [] }, knownFacts: [], calculated: { totals: { calories: 100 } },
    review: { comparisons: [], uncertainties: [] }, assumptions: {}, fit: null,
    provenance: { source: null, origins: [], importSchemaVersion: null },
    versions: { snapshot: 1, calculation: 1, fit: 1, fiberWeight: 1, adjustedCarb: 1, fodmapEquivalent: 1 },
    contentHash: n === 1 ? hash1 : hash2, idempotencyKey: 'd'.repeat(64), namespace: 'default-app-id',
    version: n, versionId: ml + '~v' + n,
    supersedes: n === 1 ? null : { version: n - 1, versionId: ml + '~v' + (n - 1), contentHash: hash1 },
    createdAt: stamp(), ...changes,
});
const head = (n = 1, changes: Record<string, unknown> = {}) => ({
    schemaVersion: 1, ownerUid: uid, mealId: ml, title: 'Test bowl', headVersion: n,
    headVersionId: ml + '~v' + n, headContentHash: n === 1 ? hash1 : hash2,
    updatedAt: stamp(), ...changes,
});
// The mealStore.saveMealVersion write shape: one transaction sets the version
// document, then sets (first save) or updates (later saves) the head document.
async function saveV1(db: Firestore, vChanges: Record<string, unknown> = {}, hChanges: Record<string, unknown> = {}) {
    return runTransaction(db, async (tx) => {
        tx.set(doc(db, path('mealRecordVersions', ml + '~v1')), version(1, vChanges));
        tx.set(doc(db, path('mealRecords', ml)), head(1, { createdAt: stamp(), ...hChanges }));
    });
}
async function saveV2(db: Firestore, vChanges: Record<string, unknown> = {}, hChanges: Record<string, unknown> = {}) {
    return runTransaction(db, async (tx) => {
        tx.set(doc(db, path('mealRecordVersions', ml + '~v2')), version(2, vChanges));
        tx.update(doc(db, path('mealRecords', ml)), head(2, hChanges));
    });
}
const owner = () => env.authenticatedContext(uid).firestore() as unknown as Firestore;
beforeAll(async () => { env = await initializeTestEnvironment({ projectId: 'demo-website-rules-test', firestore: { rules: readFileSync('firestore.rules', 'utf8'), host: '127.0.0.1', port: 8080 } }); });
beforeEach(async () => env.clearFirestore());
afterAll(async () => env.cleanup());
describe('meal store boundary (source only)', () => {
    it('allows the owner v1 and v2 saves in the mealStore transaction shape', async () => {
        const db = owner();
        await assertSucceeds(saveV1(db));
        await assertSucceeds(saveV2(db));
        const snap = await getDoc(doc(db, path('mealRecords', ml)));
        expect(snap.data()?.headVersion).toBe(2);
    });
    it('allows a rebuilt v2 record carrying a valid rebuiltFrom, and denies a malformed one', async () => {
        const db = owner();
        await assertSucceeds(saveV1(db));
        await assertFails(saveV2(db, { rebuiltFrom: { mealId: ml, version: 1, contentHash: 'not-a-hash' } }));
        await assertSucceeds(saveV2(db, { rebuiltFrom: { mealId: ml, version: 1, contentHash: hash1 } }));
        const snap = await getDoc(doc(db, path('mealRecords', ml)));
        expect(snap.data()?.headVersion).toBe(2);
    });
    it('denies version update and delete, and head delete', async () => {
        const db = owner();
        await assertSucceeds(saveV1(db));
        await assertFails(updateDoc(doc(db, path('mealRecordVersions', ml + '~v1')), { title: 'Rewrite' }));
        await assertFails(deleteDoc(doc(db, path('mealRecordVersions', ml + '~v1'))));
        await assertFails(deleteDoc(doc(db, path('mealRecords', ml))));
    });
    it('denies a head rewrite that is not a one-step advance tied to a new version', async () => {
        const db = owner();
        await assertSucceeds(saveV1(db));
        // Title-only touch: no version advance.
        await assertFails(updateDoc(doc(db, path('mealRecords', ml)), { title: 'Renamed', updatedAt: stamp() }));
        // Skip from v1 to v3.
        await assertFails(runTransaction(db, async (tx) => {
            tx.set(doc(db, path('mealRecordVersions', ml + '~v3')), version(3, { supersedes: { version: 2, versionId: ml + '~v2', contentHash: hash2 } }));
            tx.update(doc(db, path('mealRecords', ml)), head(3));
        }));
        // Advance to v2 but point the head at a different hash than the version carries.
        await assertFails(saveV2(db, {}, { headContentHash: 'sha256:' + '0'.repeat(64) }));
        // An otherwise valid v2 save that rewrites the head creation time.
        await assertFails(saveV2(db, {}, { createdAt: Timestamp.fromMillis(0) }));
    });
    it('denies standalone version or head creates and a mismatched supersedes', async () => {
        const db = owner();
        await assertFails(setDoc(doc(db, path('mealRecordVersions', ml + '~v1')), version(1)));
        await assertFails(setDoc(doc(db, path('mealRecords', ml)), head(1, { createdAt: stamp() })));
        await assertSucceeds(saveV1(db));
        await assertFails(saveV2(db, { supersedes: { version: 1, versionId: ml + '~v1', contentHash: 'sha256:' + '0'.repeat(64) } }));
        await assertFails(saveV2(db, { supersedes: null }));
    });
    it('denies malformed version shapes', async () => {
        const db = owner();
        await assertFails(saveV1(db, { lines: [] }));
        await assertFails(saveV1(db, { extra: 'no' }));
        await assertFails(saveV1(db, { ownerUid: 'someone-else' }));
        await assertFails(saveV1(db, { namespace: 'other-app' }));
        // Hash format isolated: version and head carry the same malformed hash,
        // so only the format checks can deny this save.
        await assertFails(saveV1(db, { contentHash: 'zz' }, { headContentHash: 'zz' }));
        await assertFails(saveV1(db, { versionId: ml + '~v9' }));
        await assertFails(saveV1(db, {}, { headVersion: 2, headVersionId: ml + '~v2' }));
    });
    it('denies pairing with pre-existing orphan documents from before these rules', async () => {
        const db = owner();
        await assertSucceeds(saveV1(db));
        // An orphan v2 version, as writable under the old generic rule, whose
        // fields exactly match what a head advance to v2 would link to.
        await env.withSecurityRulesDisabled(async (ctx) => {
            const raw = ctx.firestore() as unknown as Firestore;
            await setDoc(doc(raw, path('mealRecordVersions', ml + '~v2')), version(2));
        });
        // A head-only advance may not pair with the pre-existing version,
        // which never passed the version create validation.
        await assertFails(runTransaction(db, async (tx) => {
            tx.update(doc(db, path('mealRecords', ml)), head(2));
        }));
    });
    it('denies a standalone v1 version create against a pre-existing head', async () => {
        const db = owner();
        // An orphan head, as writable under the old generic rule, already
        // pointing at the v1 version id with the matching hash.
        await env.withSecurityRulesDisabled(async (ctx) => {
            const raw = ctx.firestore() as unknown as Firestore;
            await setDoc(doc(raw, path('mealRecords', ml)), head(1, { createdAt: Timestamp.fromMillis(1000) }));
        });
        await assertFails(setDoc(doc(db, path('mealRecordVersions', ml + '~v1')), version(1)));
    });
    it('denies generic writes to the meal collections (no bypass around the specific rules)', async () => {
        const db = owner();
        await assertFails(setDoc(doc(db, path('mealRecords', ml)), { legacy: true }));
        await assertFails(setDoc(doc(db, path('mealRecordVersions', ml + '~v1')), { legacy: true }));
    });
    it('denies cross-user and unauthenticated access', async () => {
        // Ownership isolated: an otherwise valid v1 save against empty paths,
        // attempted by another user and by an unauthenticated caller.
        const other = env.authenticatedContext('other-user').firestore() as unknown as Firestore;
        await assertFails(saveV1(other));
        const anon = env.unauthenticatedContext().firestore() as unknown as Firestore;
        await assertFails(saveV1(anon));
        await assertSucceeds(saveV1(owner()));
        await assertFails(getDoc(doc(other, path('mealRecords', ml))));
        await assertFails(getDoc(doc(other, path('mealRecordVersions', ml + '~v1'))));
        await assertFails(getDoc(doc(anon, path('mealRecords', ml))));
    });
});
