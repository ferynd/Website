import { it, expect, describe } from 'vitest';
import fs from 'node:fs';
import { parseFdcFood, parseFnddsPortionDescription, extractStateWords, PermanentSourceError } from '../../../shared/nutrition/research/fdcFood.js';
import { buildConversion, toGrams } from '../../../shared/nutrition/ingredientConversion.js';
import { resolveLineQuantity } from '../../../shared/nutrition/import/ingredientList.js';
import { fixture } from './ingredientFixtures.js';
function loadFixture(relPath) {
    const url = new URL(`../../../../scripts/fixtures/nutrition/fdc/${relPath}`, import.meta.url);
    return JSON.parse(fs.readFileSync(url, 'utf8'));
}
describe('FDC Food Parser', () => {
    it('parses bulk Foundation food fixture and extracts nutrients, portions, and state words', async () => {
        const raw = loadFixture('apple-bulk.json');
        const result = await parseFdcFood(raw, { release: '2024-10-31' });
        expect(result.type).toBe('fdc');
        expect(result.recordId).toBe('9900001');
        expect(result.fdcId).toBe(9900001);
        expect(result.dataType).toBe('Foundation');
        expect(result.title).toBe('Apples, raw, with skin, synthetic test item');
        expect(result.release).toBe('2024-10-31');
        expect(result.checksum).toMatch(/^sha256:[a-f0-9]{64}$/);
        expect(result.extractedStateWords).toContain('raw');
        // Check nutrients parsed
        const energy = result.nutrients.find(n => n.nutrientId === 1008);
        expect(energy).toBeDefined();
        expect(energy.amount).toBe(52);
        expect(energy.unitName).toBe('kcal');
        // Check portions: density is never inferred, only household or piece
        expect(result.portions.length).toBe(2);
        for (const p of result.portions) {
            expect(['household', 'piece']).toContain(p.kind);
            expect(p.grams).toBeGreaterThan(0);
            expect(p.amount).toBeGreaterThan(0);
        }
    });
    it('parses flat API food shape with identical nutrient values', async () => {
        const raw = loadFixture('apple-api.json');
        const result = await parseFdcFood(raw, { release: '2024-10-31' });
        expect(result.recordId).toBe('9900001');
        const energy = result.nutrients.find(n => n.nutrientId === 1008);
        expect(energy?.amount).toBe(52);
        const carbs = result.nutrients.find(n => n.nutrientId === 1005);
        expect(carbs?.amount).toBe(13.8);
    });
    it('identifies LOQ values and flags them with isBelowLoq', async () => {
        const raw = loadFixture('loq-food.json');
        const result = await parseFdcFood(raw, { release: '2024-10-31' });
        const fat = result.nutrients.find(n => n.nutrientId === 1004);
        expect(fat).toBeDefined();
        expect(fat.amount).toBe(0);
        expect(fat.isBelowLoq).toBe(true);
        expect(fat.loq).toBe(0.05);
        const sodium = result.nutrients.find(n => n.nutrientId === 1093);
        expect(sodium).toBeDefined();
        expect(sodium.isBelowLoq).toBe(true);
        expect(sodium.loq).toBe(0.2);
    });
    it('throws PermanentSourceError on malformed inputs', async () => {
        await expect(parseFdcFood(null)).rejects.toThrow(PermanentSourceError);
        await expect(parseFdcFood({})).rejects.toThrow(PermanentSourceError);
        const missingId = loadFixture('malformed-missing-id.json');
        await expect(parseFdcFood(missingId)).rejects.toThrow(PermanentSourceError);
        const stringAmount = loadFixture('malformed-string-amount.json');
        await expect(parseFdcFood(stringAmount)).rejects.toThrow(PermanentSourceError);
        const duplicateNutrient = loadFixture('malformed-duplicate-nutrient.json');
        await expect(parseFdcFood(duplicateNutrient)).rejects.toThrow(PermanentSourceError);
    });
    it('extracts state words accurately for conflict checking', () => {
        expect(extractStateWords('Apples, raw, with skin')).toEqual(['raw']);
        expect(extractStateWords('Lentils, mature seeds, cooked, boiled, without salt')).toEqual(expect.arrayContaining(['cooked', 'boiled', 'unsalted']));
        expect(extractStateWords('Chicken, pan-fried, drained')).toEqual(expect.arrayContaining(['pan-fried', 'drained']));
        expect(extractStateWords('Plain flour')).toEqual([]);
    });
});
it.each([
    ['tablespoon', 'tbsp', 'tbsp', undefined],
    ['tbsp', 'Tablespoons', 'tbsp', undefined],
    ['cups', 'cup', 'cup', undefined],
    ['cup', 'sliced', 'cup', 'sliced'],
    ['cup', 'cup, chopped', 'cup', 'cup, chopped'],
    ['piece', 'large', 'piece', 'large'],
])('normalizes FDC portion %s / %s without redundant qualifiers', async (measure, modifier, unit, unitQualifier) => {
    const raw = loadFixture('apple-bulk.json');
    raw.foodPortions = [{ amount: 1, gramWeight: 125, measureUnit: { name: measure }, modifier }];
    const result = await parseFdcFood(raw);
    expect(result.portions).toEqual([{ kind: unit === 'piece' ? 'piece' : 'household', unit, unitQualifier, amount: 1, grams: 125 }]);
});
it('keeps Foundation portionDescription from replacing a real measure unit', async () => {
    const raw = loadFixture('apple-bulk.json');
    raw.foodPortions = [{ amount: 1, gramWeight: 105, measureUnit: { name: 'cup' }, modifier: '', portionDescription: 'shredded' }];
    const result = await parseFdcFood(raw);
    expect(result.portions).toEqual([{ kind: 'household', unit: 'cup', unitQualifier: undefined, amount: 1, grams: 105 }]);
});
it('keeps SR Legacy undetermined modifiers on the existing measure path', async () => {
    const raw = loadFixture('apple-bulk.json');
    raw.dataType = 'SR Legacy';
    raw.foodPortions = [{ amount: 1, gramWeight: 32, measureUnit: { name: 'undetermined' }, modifier: 'slice (5" x 3" x 1/2")' }];
    const result = await parseFdcFood(raw);
    expect(result.portions).toEqual([{ kind: 'piece', unit: 'undetermined', unitQualifier: 'slice (5" x 3" x 1/2")', amount: 1, grams: 32 }]);
});
it.each([
    ['1 fl oz (NFS)', 1, 'fl oz', undefined],
    ['1 fl oz (no ice)', 1, 'fl oz', 'no ice'],
    ['1 fl oz (with ice)', 1, 'fl oz', 'with ice'],
    ['1 fl oz', 1, 'fl oz', undefined],
    ['1 cup', 1, 'cup', undefined],
    ['1 cup, NFS', 1, 'cup', undefined],
    ['1 cup (8 fl oz)', 1, 'cup', '8 fl oz'],
    ['1/2 cup', 0.5, 'cup', undefined],
    ['1 tablespoon', 1, 'tbsp', undefined],
    ['1 slice', 1, 'slice', undefined],
    ['1 slice, crust not eaten', 1, 'slice', 'crust not eaten'],
    ['1 large or thick slice', 1, 'slice', 'large or thick'],
    ['1 small or thin/very thin slice', 1, 'slice', 'small or thin/very thin'],
    ['1 medium or regular slice', 1, 'slice', 'medium or regular'],
    ['1 piece', 1, 'piece', undefined],
    ['1 piece, NFS', 1, 'piece', undefined],
    ['1 medium paper (8-5/8" dia)', 1, 'wrapper', 'medium 8-5/8" dia'],
    ['1 large paper (12-3/8" dia)', 1, 'wrapper', 'large 12-3/8" dia'],
    ['1 small paper (6-3/8" dia)', 1, 'wrapper', 'small 6-3/8" dia'],
    ['1 cubic inch', 1, 'cubic inch', undefined],
    ['1 oz', 1, 'oz', undefined],
    ['1 oz, cooked', 1, 'oz', 'cooked'],
    ['1 sausage (10-1/4" long  x 1-3/8" dia)', 1, 'sausage', '10-1/4" long x 1-3/8" dia'],
    ['1 large', 1, 'piece', 'large'],
    ['1 medium pizza (11-12" diameter)', 1, 'piece', 'medium 11-12" diameter'],
    ['1 sheet', 1, 'sheet', undefined],
    ['Quantity not specified', 1, 'portion', undefined],
])('parses FNDDS portion description %s', (description, amount, unit, unitQualifier) => {
    expect(parseFnddsPortionDescription(description)).toEqual({ amount, unit, unitQualifier, description });
});
function fnddsFood(description, portions) {
    const raw = loadFixture('apple-bulk.json');
    raw.dataType = 'Survey (FNDDS)';
    raw.description = description;
    raw.foodPortions = portions.map((portion, i) => ({
        amount: null,
        gramWeight: portion.grams,
        modifier: portion.modifier,
        portionDescription: portion.description,
        measureUnit: { id: 9999, name: 'undetermined', abbreviation: 'undetermined' },
        sequenceNumber: i + 1,
    }));
    return raw;
}
async function conversionsFrom(portions, state) {
    const { ref } = await fixture();
    const conversions = [];
    for (const portion of portions) {
        conversions.push(await buildConversion({
            variantRef: ref,
            kind: portion.kind,
            unit: portion.unit,
            ...(portion.unitQualifier ? { unitQualifier: portion.unitQualifier } : {}),
            amount: portion.amount,
            grams: portion.grams,
            state,
            source: { type: 'fdc' },
            confidence: 1,
        }));
    }
    return conversions;
}
describe('FNDDS portion publishing', () => {
    it('publishes pomegranate juice household units so fl oz resolves', async () => {
        const result = await parseFdcFood(fnddsFood('Pomegranate juice, 100%', [
            { description: '1 fl oz (NFS)', grams: 31, modifier: '30008' },
            { description: '1 fl oz (no ice)', grams: 31, modifier: '30001' },
            { description: 'Quantity not specified', grams: 248, modifier: '90000' },
            { description: '1 fl oz (with ice)', grams: 23, modifier: '30009' },
        ]));
        expect(result.portions).toEqual([
            { kind: 'household', unit: 'fl oz', unitQualifier: undefined, amount: 1, grams: 31 },
            { kind: 'household', unit: 'fl oz', unitQualifier: 'no ice', amount: 1, grams: 31 },
            { kind: 'household', unit: 'portion', unitQualifier: undefined, amount: 1, grams: 248 },
            { kind: 'household', unit: 'fl oz', unitQualifier: 'with ice', amount: 1, grams: 23 },
        ]);
        expect(result.portions.every(p => p.unit !== 'undetermined' && !/^\d+$/.test(p.unitQualifier || ''))).toBe(true);
        const conversions = await conversionsFrom(result.portions, 'ready-to-drink');
        expect(toGrams(1, 'fl oz', '', conversions, 'ready-to-drink')).toEqual({ grams: 31, conversionId: conversions[0].conversionId });
        expect(toGrams(1, 'fl oz', 'with ice', conversions, 'ready-to-drink')).toEqual({ grams: 23, conversionId: conversions[3].conversionId });
        expect(resolveLineQuantity({
            quantity: { original: { amount: 1, unit: 'fl oz' } },
            variant: { state: 'ready-to-drink' },
        }, conversions)).toMatchObject({ converted: true, quantity: { g: 31 } });
    });
    it.each([
        ['Bread, egg, Challah', [
            { description: '1 cubic inch', grams: 3.7, modifier: '51000' },
            { description: '1 slice, crust not eaten', grams: 14, modifier: '62011' },
            { description: 'Quantity not specified', grams: 31, modifier: '90000' },
            { description: '1 large or thick slice', grams: 43, modifier: '61039' },
            { description: '1 small or thin/very thin slice', grams: 24, modifier: '64354' },
            { description: '1 medium or regular slice', grams: 31, modifier: '64355' },
        ], 'slice', 31, 'as-sold'],
        ['Brioche', [
            { description: 'Quantity not specified', grams: 70, modifier: '90000' },
            { description: '1 piece', grams: 77, modifier: '61667' },
        ], 'piece', 77, 'as-sold'],
        ['Cheese, paneer', [
            { description: '1 cup', grams: 246, modifier: '10205' },
            { description: 'Quantity not specified', grams: 123, modifier: '90000' },
        ], 'cup', 246, 'as-sold'],
        ['Pepperoni, NFS', [
            { description: 'Quantity not specified', grams: 56, modifier: '90000' },
            { description: '1 sausage (10-1/4" long  x 1-3/8" dia)', grams: 251, modifier: '61870' },
            { description: '1 slice', grams: 2, modifier: '61935' },
            { description: '1 cup, NFS', grams: 140, modifier: '10010' },
        ], 'cup', 140, 'as-sold'],
        ['Rice paper', [
            { description: '1 medium paper (8-5/8" dia)', grams: 15, modifier: '63691' },
            { description: '1 large paper (12-3/8" dia)', grams: 20, modifier: '63692' },
            { description: 'Quantity not specified', grams: 18, modifier: '90000' },
            { description: '1 small paper (6-3/8" dia)', grams: 5, modifier: '63690' },
        ], 'wrapper', 15, 'as-sold'],
    ])('resolves a default household unit for %s', async (description, portions, unit, grams, state) => {
        const result = await parseFdcFood(fnddsFood(description, portions));
        expect(result.portions.every(p => p.unit !== 'undetermined' && !/^\d+$/.test(String(p.unitQualifier || '')))).toBe(true);
        const conversions = await conversionsFrom(result.portions, state);
        expect(toGrams(1, unit, '', conversions, state)).toMatchObject({ grams });
        if (description === 'Pepperoni, NFS') {
            expect(toGrams(1, 'slice', '', conversions, state)).toMatchObject({ grams: 2 });
            expect(toGrams(1, 'sausage', '', conversions, state)).toMatchObject({ grams: 251 });
        }
        if (description === 'Bread, egg, Challah') {
            expect(toGrams(1, 'cubic inch', '', conversions, state)).toMatchObject({ grams: 3.7 });
            expect(result.portions.find(p => p.unitQualifier === 'large or thick')).toMatchObject({ unit: 'slice', grams: 43 });
        }
        if (description === 'Rice paper') {
            expect(result.portions.find(p => p.unitQualifier === 'large 12-3/8" dia')).toMatchObject({ unit: 'wrapper', grams: 20 });
        }
    });
    it('publishes the six FNDDS catalog profiles with resolvable household units', async () => {
        const manifest = JSON.parse(fs.readFileSync(new URL('../../../shared/nutrition/catalog/nutrition-curated/manifest.json', import.meta.url), 'utf8'));
        const want = {
            'pomegranate-juice-100-percent-ready-to-drink': [['fl oz', 'ready-to-drink', 31]],
            'paneer-as-sold': [['cup', 'as-sold', 246]],
            'brioche-as-sold': [['piece', 'as-sold', 77]],
            'pepperoni-as-sold': [['cup', 'as-sold', 140], ['slice', 'as-sold', 2]],
            'challah-as-sold': [['slice', 'as-sold', 31], ['cubic inch', 'as-sold', 3.7]],
            'rice-paper-wrappers-as-sold': [['wrapper', 'as-sold', 15]],
        };
        const found = new Set();
        for (const shard of Object.values(manifest.variantShards)) {
            const records = JSON.parse(fs.readFileSync(new URL('../../../shared/nutrition/catalog/nutrition-curated/' + shard.file, import.meta.url), 'utf8'));
            for (const record of records) {
                const id = record.variant.variantId;
                if (!want[id])
                    continue;
                found.add(id);
                expect(record.conversions.every(c => c.conversionId && c.unit !== 'undetermined' && !/^\d+$/.test(c.unitQualifier || ''))).toBe(true);
                for (const [unit, state, grams] of want[id]) {
                    expect(toGrams(1, unit, '', record.conversions, state)).toMatchObject({ grams });
                    expect(resolveLineQuantity({ quantity: { original: { amount: 1, unit } }, variant: { state } }, record.conversions)).toMatchObject({ converted: true, quantity: { g: grams } });
                }
            }
        }
        expect([...found].sort()).toEqual(Object.keys(want).sort());
    });
});
