import { canonicalJson, sha256Hex } from '../contentHash.js';
export class PermanentSourceError extends Error {
    constructor(message) {
        super(message);
        this.name = 'PermanentSourceError';
    }
}
export const STATE_WORDS = Object.freeze([
    'raw', 'cooked', 'boiled', 'drained', 'undrained', 'canned',
    'dried', 'dry', 'roasted', 'baked', 'fried', 'pan-fried',
    'grilled', 'braised', 'steamed', 'fresh', 'frozen',
    'salted', 'unsalted', 'fortified', 'unfortified'
]);
export function extractStateWords(text) {
    if (!text || typeof text !== 'string')
        return [];
    const normalized = text.toLowerCase().replace(/[^a-z0-9_-]+/g, ' ');
    const words = normalized.split(/\s+/).filter(Boolean);
    const found = new Set();
    for (const w of words) {
        if (STATE_WORDS.includes(w)) {
            found.add(w);
        }
    }
    // Check multi-word state phrases
    if (normalized.includes('pan fried') || normalized.includes('pan-fried')) {
        found.add('pan-fried');
    }
    if (normalized.includes('without salt') || normalized.includes('without added salt') || normalized.includes('no added salt')) {
        found.add('unsalted');
    }
    if (normalized.includes('with salt') || normalized.includes('with added salt')) {
        found.add('salted');
    }
    return [...found];
}
function classifyPortionKind(unit, modifier) {
    const text = `${unit || ''} ${modifier || ''}`.toLowerCase();
    const piecePatterns = /\b(piece|slice|item|fruit|berry|cookie|egg|leaf|clove|stalk|spear|fillet|pat|unit|head|sprig|wedge|bar|can|bottle|packet|sausage|wrapper|sheet|paper|cracker|sandwich|chip|stick)\b/;
    if (piecePatterns.test(text))
        return 'piece';
    return 'household';
}
function normalizePortionUnit(unit) {
    if (!unit || typeof unit !== 'string')
        return 'portion';
    const u = unit.trim().toLowerCase();
    if (['c', 'cup', 'cups'].includes(u))
        return 'cup';
    if (['tbsp', 'tbs', 'tablespoon', 'tablespoons'].includes(u))
        return 'tbsp';
    if (['tsp', 'teaspoon', 'teaspoons'].includes(u))
        return 'tsp';
    if (['fl oz', 'fluid ounce', 'fluid ounces'].includes(u))
        return 'fl oz';
    if (['oz', 'ounce', 'ounces'].includes(u))
        return 'oz';
    if (['g', 'gram', 'grams'].includes(u))
        return 'g';
    if (['ml', 'milliliter', 'milliliters'].includes(u))
        return 'mL';
    return unit.trim();
}
const FNDDS_UNIT_NOUNS = [
    [/\bfl\.?\s*oz\b|\bfluid ounces?\b/i, 'fl oz'],
    [/\bcubic inch(?:es)?\b/i, 'cubic inch'],
    [/\bsurface inch(?:es)?\b/i, 'surface inch'],
    [/\btablespoons?\b|\btbsp\b/i, 'tbsp'],
    [/\bteaspoons?\b|\btsp\b/i, 'tsp'],
    [/\bcups?\b/i, 'cup'],
    [/\bounces?\b|\boz\b/i, 'oz'],
    [/\bgrams?\b/i, 'g'],
    [/\bmilliliters?\b|\bml\b/i, 'mL'],
    [/\bslices?\b/i, 'slice'],
    [/\bpieces?\b/i, 'piece'],
    [/\bpapers?\b|\bwrappers?\b/i, 'wrapper'],
    [/\bsheets?\b/i, 'sheet'],
    [/\bsausages?\b/i, 'sausage'],
    [/\bcrackers?\b/i, 'cracker'],
    [/\bsandwich(?:es)?\b/i, 'sandwich'],
    [/\beggs?\b/i, 'egg'],
    [/\bfillets?\b/i, 'fillet'],
    [/\bpackages?\b/i, 'package'],
    [/\bpackets?\b/i, 'packet'],
    [/\bbottles?\b/i, 'bottle'],
    [/\bcans?\b/i, 'can'],
    [/\bpouches?\b/i, 'pouch'],
    [/\bbags?\b/i, 'bag'],
    [/\bcontainers?\b/i, 'container'],
    [/\bbars?\b/i, 'bar'],
    [/\bsticks?\b/i, 'stick'],
    [/\bchips?\b/i, 'chip'],
    [/\bpizzas?\b/i, 'piece'],
    [/\bdrinks?\b/i, 'piece'],
    [/\bfish\b/i, 'piece'],
    [/\bbreasts?\b/i, 'piece'],
    [/\bdrumsticks?\b/i, 'piece'],
    [/\bthighs?\b/i, 'piece'],
    [/\blegs?\b/i, 'piece'],
    [/\bpancakes?\b/i, 'piece'],
    [/\bwaffles?\b/i, 'piece'],
    [/\brolls?\b/i, 'piece'],
    [/\bpies?\b/i, 'piece'],
    [/\bpatt(?:y|ies)\b/i, 'piece'],
    [/\bmeatballs?\b/i, 'piece'],
    [/\bcupcakes?\b/i, 'piece'],
];
const FNDDS_SIZE_ONLY = /^(extra large|extra-large|large|medium|small|regular|miniature(?:\/bite size)?|miniature|miniature\/slider|whole)$/i;
const FNDDS_SIZE_PREFIX = /^(extra large|extra-large|large|medium|small|regular|miniature(?:\/bite size)?|miniature\/slider|miniature|whole)\b/i;
function parseFnddsAmount(token) {
    if (!token)
        return null;
    if (/^\d+\/\d+$/.test(token)) {
        const [num, den] = token.split('/').map(Number);
        return den > 0 ? num / den : null;
    }
    if (/^\d+(?:\.\d+)?$/.test(token))
        return Number(token);
    return null;
}
function cleanFnddsQualifier(text) {
    if (!text)
        return undefined;
    let q = text
        .replace(/\(\s*NFS\s*\)/ig, ' ')
        .replace(/\bNFS\b/ig, ' ')
        .replace(/[()]/g, ' ')
        .replace(/\s*,\s*/g, ', ')
        .replace(/\s+/g, ' ')
        .replace(/^[\s,;:-]+|[\s,;:-]+$/g, '')
        .trim();
    return q || undefined;
}
/**
 * FNDDS stores the household measure in portionDescription. measureUnit is
 * always "undetermined" and modifier is a numeric USDA portion code.
 */
export function parseFnddsPortionDescription(description) {
    if (!description || typeof description !== 'string')
        return null;
    const text = description.trim();
    if (!text)
        return null;
    const collapsed = text.replace(/\s+/g, ' ');
    if (/^quantity not specified\b/i.test(collapsed))
        return { amount: 1, unit: 'portion', unitQualifier: undefined, description: text };
    if (/^guideline amount\b/i.test(collapsed))
        return { amount: 1, unit: 'portion', unitQualifier: cleanFnddsQualifier(collapsed.replace(/^guideline amount\s*/i, '')), description: text };
    const tokens = collapsed.split(' ');
    let amount = parseFnddsAmount(tokens[0]);
    let rest = amount != null ? tokens.slice(1).join(' ') : collapsed;
    if (amount == null)
        amount = 1;
    if (!rest)
        return { amount, unit: 'portion', unitQualifier: undefined, description: text };
    let unit = null;
    let matched = null;
    let matchIndex = Infinity;
    for (const [pattern, normalized] of FNDDS_UNIT_NOUNS) {
        const m = rest.match(pattern);
        if (!m || m.index == null)
            continue;
        if (m.index < matchIndex || (m.index === matchIndex && m[0].length > (matched || '').length)) {
            unit = normalized;
            matched = m[0];
            matchIndex = m.index;
        }
    }
    if (!unit && FNDDS_SIZE_ONLY.test(rest))
        return { amount, unit: 'piece', unitQualifier: rest.toLowerCase(), description: text };
    if (!unit && FNDDS_SIZE_PREFIX.test(rest))
        return { amount, unit: 'piece', unitQualifier: cleanFnddsQualifier(rest), description: text };
    if (!unit) {
        const noun = rest.replace(/\(.*$/, '').split(/[,\s]/).filter(Boolean)[0];
        unit = noun ? noun.toLowerCase() : 'portion';
        matched = noun;
    }
    const leftover = matched ? rest.replace(new RegExp(matched.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i'), ' ') : rest;
    return { amount, unit: normalizePortionUnit(unit), unitQualifier: cleanFnddsQualifier(leftover), description: text };
}
function fnddsDefaultScore(portion) {
    const d = (portion.description || '').toLowerCase();
    if (!portion.unitQualifier)
        return 0;
    if (/\bnfs\b/.test(d))
        return 1;
    if (/medium or regular/.test(d))
        return 2;
    if (/\bmedium\b/.test(d) && !/\b(small|large)\b/.test(d))
        return 3;
    if (/\bregular\b/.test(d))
        return 4;
    return 10;
}
function finalizeFnddsPortions(portions) {
    const groups = new Map();
    for (const portion of portions) {
        const list = groups.get(portion.unit) || [];
        list.push(portion);
        groups.set(portion.unit, list);
    }
    for (const group of groups.values()) {
        const unqualified = group.filter(p => !p.unitQualifier);
        if (unqualified.length === 1)
            continue;
        if (unqualified.length === 0) {
            const ranked = [...group].sort((a, b) => fnddsDefaultScore(a) - fnddsDefaultScore(b));
            if (group.length === 1 || fnddsDefaultScore(ranked[0]) < 10)
                ranked[0].unitQualifier = undefined;
            continue;
        }
        const ranked = [...unqualified].sort((a, b) => fnddsDefaultScore(a) - fnddsDefaultScore(b));
        for (const extra of ranked.slice(1))
            extra.unitQualifier = cleanFnddsQualifier(extra.description) || extra.description;
    }
    return portions.map(({ description, ...portion }) => portion);
}
/**
 * Parses raw USDA FoodData Central food record (supports both bulk download shape
 * and API responses).
 *
 * Throws PermanentSourceError on malformed input, non-numeric amounts, or duplicate nutrient IDs.
 */
export async function parseFdcFood(json, { release = 'unknown', accessedAt } = {}) {
    if (!json || typeof json !== 'object') {
        throw new PermanentSourceError('Invalid FDC food: expected JSON object');
    }
    if (json.servingSize != null && (!Number.isFinite(json.servingSize) || json.servingSize <= 0))
        throw new PermanentSourceError('Invalid servingSize');
    const fdcId = json.fdcId;
    if (typeof fdcId !== 'number' || !Number.isSafeInteger(fdcId) || fdcId <= 0) {
        throw new PermanentSourceError(`Invalid or missing fdcId: ${fdcId}`);
    }
    const description = json.description;
    if (typeof description !== 'string' || !description.trim()) {
        throw new PermanentSourceError(`Invalid or missing description for fdcId ${fdcId}`);
    }
    if (!Array.isArray(json.foodNutrients)) {
        throw new PermanentSourceError(`Invalid or missing foodNutrients array for fdcId ${fdcId}`);
    }
    const seenNutrientIds = new Set();
    const nutrients = [];
    for (const item of json.foodNutrients) {
        if (!item || typeof item !== 'object') {
            throw new PermanentSourceError(`Malformed foodNutrient item in fdcId ${fdcId}`);
        }
        const nutrientId = item.nutrient?.id ?? item.nutrientId;
        if (typeof nutrientId !== 'number' || !Number.isSafeInteger(nutrientId)) {
            throw new PermanentSourceError(`Invalid or missing nutrient ID in fdcId ${fdcId}`);
        }
        if (seenNutrientIds.has(nutrientId)) {
            throw new PermanentSourceError(`Duplicate nutrientId ${nutrientId} in fdcId ${fdcId}`);
        }
        seenNutrientIds.add(nutrientId);
        const rawAmount = item.amount !== undefined ? item.amount : item.value;
        if (rawAmount !== null && rawAmount !== undefined) {
            if (typeof rawAmount !== 'number' || !Number.isFinite(rawAmount) || rawAmount < 0) {
                throw new PermanentSourceError(`Non-numeric amount for nutrient ${nutrientId} in fdcId ${fdcId}: ${rawAmount}`);
            }
        }
        const nutrientNumber = item.nutrient?.number ?? item.nutrientNumber ?? '';
        const nutrientName = item.nutrient?.name ?? item.nutrientName ?? '';
        const unitName = item.nutrient?.unitName ?? item.unitName ?? '';
        for (const key of ['loq', 'limitOfQuantification', 'min', 'max', 'median'])
            if (item[key] != null && (!Number.isFinite(item[key]) || item[key] < 0))
                throw new PermanentSourceError(`Invalid numeric ${key}`);
        // LOQ detection: amount 0 with a quantification limit above 0
        let loq = null;
        if (Number.isFinite(Number(item.loq)) && Number(item.loq) > 0) {
            loq = Number(item.loq);
        }
        else if (Number.isFinite(Number(item.limitOfQuantification)) && Number(item.limitOfQuantification) > 0) {
            loq = Number(item.limitOfQuantification);
        }
        else if (Array.isArray(item.nutrientAnalysisDetails)) {
            for (const d of item.nutrientAnalysisDetails) {
                for (const key of ['loq', 'limitOfQuantification'])
                    if (d[key] != null && (!Number.isFinite(d[key]) || d[key] < 0))
                        throw new PermanentSourceError(`Invalid numeric ${key}`);
                if (Number.isFinite(Number(d.loq)) && Number(d.loq) > 0) {
                    loq = Number(d.loq);
                    break;
                }
                if (Number.isFinite(Number(d.limitOfQuantification)) && Number(d.limitOfQuantification) > 0) {
                    loq = Number(d.limitOfQuantification);
                    break;
                }
            }
        }
        const derivationCode = item.foodNutrientDerivation?.code || item.derivationCode;
        const isLoq = ((rawAmount === 0 || rawAmount === null || rawAmount === undefined) && loq !== null && loq > 0) ||
            (derivationCode === 'LOQ' && loq !== null && loq > 0);
        nutrients.push({
            nutrientId,
            nutrientNumber: String(nutrientNumber),
            nutrientName: String(nutrientName),
            unitName: String(unitName),
            amount: rawAmount !== null && rawAmount !== undefined ? Number(rawAmount) : null,
            min: Number.isFinite(Number(item.min)) ? Number(item.min) : null,
            max: Number.isFinite(Number(item.max)) ? Number(item.max) : null,
            median: Number.isFinite(Number(item.median)) ? Number(item.median) : null,
            loq,
            isBelowLoq: Boolean(isLoq),
            derivationCode: derivationCode || null,
        });
    }
    // Portion parsing
    const portions = [];
    const isFndds = json.dataType === 'Survey (FNDDS)';
    if (Array.isArray(json.foodPortions)) {
        for (const p of json.foodPortions) {
            if (!p || typeof p !== 'object')
                continue;
            if (p.gramWeight != null && !Number.isFinite(p.gramWeight))
                throw new PermanentSourceError('Invalid gramWeight');
            if (p.amount != null && !Number.isFinite(p.amount))
                throw new PermanentSourceError('Invalid portion amount');
            const gramWeight = p.gramWeight;
            if (!Number.isFinite(gramWeight) || gramWeight <= 0)
                continue;
            if (isFndds) {
                const parsed = parseFnddsPortionDescription(p.portionDescription);
                if (!parsed)
                    continue;
                portions.push({
                    kind: classifyPortionKind(parsed.unit, parsed.unitQualifier),
                    unit: parsed.unit,
                    unitQualifier: parsed.unitQualifier,
                    amount: parsed.amount,
                    grams: gramWeight,
                    description: parsed.description,
                });
                continue;
            }
            const amount = Number.isFinite(Number(p.amount)) && Number(p.amount) > 0 ? Number(p.amount) : 1;
            const unitRaw = p.measureUnit?.name || p.modifier || 'portion';
            const unit = normalizePortionUnit(unitRaw);
            const modifier = typeof p.modifier === 'string' ? p.modifier.trim() : '';
            const unitQualifier = modifier && p.measureUnit?.name && normalizePortionUnit(modifier).toLowerCase() !== unit.toLowerCase() ? modifier : undefined;
            const kind = classifyPortionKind(unit, p.modifier);
            portions.push({
                kind,
                unit,
                unitQualifier,
                amount,
                grams: gramWeight,
            });
        }
    }
    const publishedPortions = isFndds ? finalizeFnddsPortions(portions) : portions;
    const checksum = 'sha256:' + await sha256Hex(canonicalJson(json));
    const dataType = json.dataType || 'Foundation';
    const publishedAt = json.publicationDate || undefined;
    const accessDate = accessedAt || new Date().toISOString().slice(0, 10);
    return {
        type: 'fdc',
        recordId: String(fdcId),
        fdcId,
        dataType,
        title: description.trim(),
        description: description.trim(),
        release: String(release),
        publishedAt,
        accessedAt: accessDate,
        originalBasis: 'per_100g_edible',
        permittedUse: 'CC0 1.0 (re-verify at pin)',
        checksum,
        nutrients,
        portions: publishedPortions,
        servingSize: Number.isFinite(Number(json.servingSize)) ? Number(json.servingSize) : null,
        servingSizeUnit: json.servingSizeUnit ? String(json.servingSizeUnit).trim() : null,
        extractedStateWords: extractStateWords(description),
    };
}
