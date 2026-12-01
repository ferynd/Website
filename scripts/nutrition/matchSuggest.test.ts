import { it, expect, afterEach } from 'vitest';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readPinnedBulk } from './fdcBulkReader';
import { CATALOG_SYNONYMS, CATEGORY_RELEVANCE_WEIGHT, foldPlural, suggestCandidates, suggestFromBulk, suggestionTokens } from './matchSuggest';
import { researchCli } from './researchCli';
const temp: string[] = [];
afterEach(async () => { await Promise.all(temp.splice(0).map(p => rm(p, { recursive: true, force: true }))); });
async function dir() { const p = await mkdtemp(path.join(tmpdir(), 'ct63-suggest-')); temp.push(p); return p; }
const fixture = async (name: string) => JSON.parse(await readFile(`scripts/fixtures/nutrition/fdc/${name}`, 'utf8'));
it('ranks candidates by name and alias word hits and drops foods with no hit', async () => {
    const foods = [await fixture('legume-bulk.json'), await fixture('oil-bulk.json'), await fixture('apple-bulk.json')];
    expect(suggestionTokens({ name: 'Oil, olive, extra-virgin', aliases: ['EVOO'] })).toEqual(['oil', 'olive', 'extra', 'virgin', 'evoo']);
    const ranked = suggestCandidates({ name: 'Oil, olive, extra-virgin' }, foods);
    expect(ranked.map(c => c.fdcId)).toEqual([foods[1].fdcId]);
    expect(ranked[0]).toMatchObject({ score: 4, description: foods[1].description });
    // A plural description word still matches the singular name word, and aliases count.
    expect(suggestCandidates({ name: 'Lentil', aliases: ['boiled'] }, foods)[0]).toMatchObject({ fdcId: foods[0].fdcId, score: 2 });
    expect(suggestCandidates({ name: 'Unrelated zzz' }, foods)).toEqual([]);
});
it('searches a release with a malformed record through the audit path, which the strict reader refuses', async () => {
    const root = await dir(), file = path.join(root, 'foundation.json');
    const foods = [await fixture('oil-bulk.json'), await fixture('malformed-string-amount.json'), await fixture('legume-bulk.json')];
    await writeFile(file, JSON.stringify({ _fixture: 'synthetic; not nutrition data', FoundationFoods: foods }));
    const pin = { id: 'foundation', release: 'fixture-f-v1', sha256: 'sha256:' + createHash('sha256').update(await readFile(file)).digest('hex'), fixtureOnly: true };
    await expect(readPinnedBulk(file, pin)).rejects.toThrow('Non-numeric');
    const found = await suggestFromBulk(file, pin, { name: 'Olive oil' });
    expect(found.candidates.map(c => c.fdcId)).toEqual([foods[0].fdcId]);
    expect(found).toMatchObject({ skippedRecords: 1, skippedFdcIds: [foods[1].fdcId] });
    // Pin checks still throw on the audit path.
    await expect(suggestFromBulk(file, { ...pin, sha256: 'sha256:' + '0'.repeat(64) }, { name: 'Olive oil' })).rejects.toThrow('checksum');
});
it('suggest stays review-only and returns no candidates without a pinned file', async () => {
    const id = JSON.parse(await readFile('docs/nutrition/ingredient-catalog.json', 'utf8')).entries[0].id;
    const tableBefore = await readFile('docs/nutrition/source-match-table.json', 'utf8');
    const result = await researchCli(['suggest', '--manifest-id', id], { output: () => { } });
    expect(result).toMatchObject({ reviewOnly: true, dataset: null, candidates: [], skippedRecords: 0 });
    // Suggestion output never edits the reviewed match table.
    expect(await readFile('docs/nutrition/source-match-table.json', 'utf8')).toBe(tableBefore);
});
it('folds ies, es, and trailing s symmetrically, and does not stem the exception list', () => {
    expect(foldPlural('berries')).toBe('berry');
    expect(foldPlural('tomatoes')).toBe('tomato');
    expect(foldPlural('olives')).toBe('olive');
    expect(foldPlural('molasses')).toBe('molasses');
    expect(foldPlural('hummus')).toBe('hummus');
    expect(foldPlural('asparagus')).toBe('asparagus');
    const foods = [
        { fdcId: 1, description: 'Cherries, tart', dataType: 'Foundation' },
        { fdcId: 2, description: 'Tomatoes, red, ripe', dataType: 'SR Legacy' },
        { fdcId: 3, description: 'Asparagus, raw', dataType: 'Foundation' },
    ];
    // "cherry" is not a prefix of "cherries"; the fold is what matches them.
    expect(suggestCandidates({ name: 'Cherry' }, foods).map(candidate => candidate.fdcId)).toContain(1);
    expect(suggestCandidates({ name: 'Tomato' }, foods).map(candidate => candidate.fdcId)).toContain(2);
    expect(suggestCandidates({ name: 'Asparagus' }, foods).map(candidate => candidate.fdcId)).toEqual([3]);
});
it('scores manifest aliases and the built-in synonym map', () => {
    const foods = [
        { fdcId: 1, description: 'Chickpeas, canned, drained', dataType: 'SR Legacy' },
        { fdcId: 2, description: 'Soft drink, cola', dataType: 'Foundation' },
        { fdcId: 3, description: 'Scallions, raw', dataType: 'Foundation' },
        { fdcId: 4, description: 'Soft cheese', dataType: 'Foundation' },
        { fdcId: 5, description: 'Sports drink', dataType: 'Foundation' },
        { fdcId: 6, description: 'Coriander seeds', dataType: 'SR Legacy' },
        { fdcId: 7, description: 'Coriander leaves, raw', dataType: 'Foundation' },
    ];
    expect(suggestionTokens({ name: 'Lentil', aliases: ['boiled'] })).toEqual(expect.arrayContaining(['lentil', 'boiled']));
    expect(CATALOG_SYNONYMS).toEqual(expect.arrayContaining([
        expect.arrayContaining(['soda', 'soft drink']),
        expect.arrayContaining(['cilantro', 'coriander leaves']),
        expect.arrayContaining(['garbanzo', 'chickpea']),
        expect.arrayContaining(['aubergine', 'eggplant']),
        expect.arrayContaining(['courgette', 'zucchini']),
        expect.arrayContaining(['spring onion', 'scallion']),
    ]));
    expect(suggestCandidates({ name: 'Garbanzo' }, foods).map(candidate => candidate.fdcId)).toEqual([1]);
    // "soft" and "drink" are not tokens. Only the whole phrase, including a plural last word, hits.
    expect(suggestCandidates({ name: 'Soda' }, foods).map(candidate => candidate.fdcId)).toEqual([2]);
    expect(suggestCandidates({ name: 'Soda' }, [{ fdcId: 8, description: 'Soft drinks, cola', dataType: 'Foundation' }]).map(candidate => candidate.fdcId)).toEqual([8]);
    expect(suggestCandidates({ name: 'Spring onion' }, foods).map(candidate => candidate.fdcId)).toEqual([3]);
    expect(suggestCandidates({ name: 'Cilantro' }, foods).map(candidate => candidate.fdcId)).toEqual([7]);
    expect(suggestionTokens({ name: 'Soda' })).toEqual(['soda']);
});
it('adds a category bonus smaller than one identity-token hit', () => {
    const foods = [
        { fdcId: 1, description: 'Apple, raw', dataType: 'Foundation' },
        { fdcId: 2, description: 'Apple, fruit snack', dataType: 'Foundation' },
        { fdcId: 3, description: 'Fruit snack', dataType: 'Foundation' },
        { fdcId: 4, description: 'Apple sauce, fruit', dataType: 'SR Legacy' },
    ];
    const ranked = suggestCandidates({ name: 'Apple sauce', category: 'fruits' }, foods);
    expect(ranked.map(candidate => candidate.fdcId)).toEqual([4, 2, 1]);
    expect(ranked.find(candidate => candidate.fdcId === 4)?.score).toBe(2 + CATEGORY_RELEVANCE_WEIGHT);
    expect(ranked.find(candidate => candidate.fdcId === 2)?.score).toBe(1 + CATEGORY_RELEVANCE_WEIGHT);
    expect(ranked.find(candidate => candidate.fdcId === 1)?.score).toBe(1);
    expect(CATEGORY_RELEVANCE_WEIGHT).toBeLessThan(1);
});
it('breaks equal scores by coverage, then Foundation before SR Legacy, then fdcId', () => {
    const foods = [
        { fdcId: 30, description: 'Chickpea, raw', dataType: 'SR Legacy', foodNutrients: [{ amount: 1 }, { amount: 2 }, { amount: 3 }] },
        { fdcId: 20, description: 'Chickpea, raw', dataType: 'Foundation', foodNutrients: [{ amount: 1 }] },
        { fdcId: 10, description: 'Chickpea, raw', dataType: 'Foundation', foodNutrients: [{ amount: 1 }] },
        { fdcId: 5, description: 'Chickpea, raw', dataType: 'SR Legacy', foodNutrients: [{ amount: 1 }] },
    ];
    const order = () => suggestCandidates({ name: 'Chickpea' }, foods).map(candidate => candidate.fdcId);
    const first = order();
    expect(first).toEqual([30, 10, 20, 5]);
    expect(order()).toEqual(first);
});
