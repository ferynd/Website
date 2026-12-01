import { auditPinnedBulk, type DatasetPin } from './fdcBulkReader';
import type { ManifestEntry } from './manifestReader';
/**
 * Review-only candidate search for `suggest` (#63). Candidates are ranked by
 * how many name/alias words appear in the FDC description; the operator still
 * decides physical/formulation fit. Nothing here edits the reviewed match table.
 */
const STOPWORDS = new Set(['and', 'with', 'the', 'for', 'percent', 'from']);
/**
 * Trailing s is not a plural on these words, so plural folding leaves them unchanged.
 * Applied symmetrically to target names, aliases, and candidate descriptions.
 */
export const PLURAL_EXCEPTIONS: readonly string[] = Object.freeze(['molasses', 'hummus', 'asparagus']);
const PLURAL_EXCEPTION_SET = new Set(PLURAL_EXCEPTIONS);
/**
 * Equivalent catalog phrases. Each group is one concept. A single-word
 * alternative is added to the token list; a multiword alternative matches
 * only as a whole phrase (plural folding on each word), so "soft drink"
 * does not make "soft" or "drink" a hit by themselves. Kept short and data-driven.
 */
export const CATALOG_SYNONYMS: readonly (readonly string[])[] = Object.freeze([
    Object.freeze(['soda', 'soft drink']),
    Object.freeze(['cilantro', 'coriander leaves']),
    Object.freeze(['garbanzo', 'chickpea']),
    Object.freeze(['aubergine', 'eggplant']),
    Object.freeze(['courgette', 'zucchini']),
    Object.freeze(['spring onion', 'scallion']),
]);
/**
 * Added on top of an integer token score when a description token overlaps a
 * keyword derived from the manifest category. It is strictly less than 1, and
 * it is applied only after at least one name/alias token hits, so it cannot
 * outrank a candidate with more identity-token hits or rescue a candidate
 * with none.
 */
export const CATEGORY_RELEVANCE_WEIGHT = 0.25;
function words(text: string) {
    return String(text || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}
/** Fold trailing plurals: ies → y, a true -es plural, then a trailing s. Idempotent for the folded form. */
export function foldPlural(word: string) {
    if (PLURAL_EXCEPTION_SET.has(word) || word.length <= 3)
        return word;
    if (word.endsWith('ies') && word.length > 4)
        return word.slice(0, -3) + 'y';
    if (word.endsWith('es') && word.length > 4) {
        const stem = word.slice(0, -2);
        if (/(?:s|x|z|ch|sh|o)$/.test(stem))
            return stem;
    }
    if (word.endsWith('s') && !word.endsWith('ss'))
        return word.slice(0, -1);
    return word;
}
function foldedWords(text: string) {
    return words(text).map(foldPlural);
}
/** True when phrase words occur in order, with plural folding on each word. */
function phraseHits(phrase: string, descriptionWords: string[]) {
    const parts = foldedWords(phrase);
    if (!parts.length)
        return false;
    const folded = descriptionWords.map(foldPlural);
    for (let i = 0; i <= folded.length - parts.length; i++)
        if (parts.every((part, offset) => folded[i + offset] === part))
            return true;
    return false;
}
function matchingSynonymGroups(text: string) {
    const folded = foldedWords(text);
    return CATALOG_SYNONYMS.filter(group => group.some(phrase => phraseHits(phrase, folded)));
}
/** Single-word synonyms only. Multiword alternatives stay phrases so they cannot match one word. */
function synonymTokenSupplements(text: string) {
    const extra: string[] = [];
    for (const group of matchingSynonymGroups(text))
        for (const phrase of group)
            if (!phrase.includes(' '))
                extra.push(phrase);
    return extra;
}
function synonymPhrases(texts: string[]) {
    const phrases: string[] = [];
    for (const text of texts)
        for (const group of matchingSynonymGroups(text))
            for (const phrase of group)
                if (phrase.includes(' '))
                    phrases.push(phrase);
    return [...new Set(phrases)];
}
export function suggestionTokens(entry: Pick<ManifestEntry, 'name' | 'aliases'>) {
    const base = [entry.name, ...(entry.aliases || [])];
    const all = [...base, ...base.flatMap(synonymTokenSupplements)].flatMap(words);
    return [...new Set(all.filter(w => !STOPWORDS.has(w) && (w.length >= 3 || /^\d+$/.test(w))))];
}
function tokenHits(token: string, description: string[]) {
    const folded = foldPlural(token);
    return description.some(word => word === token || word.startsWith(token) || (word.length >= 4 && token.startsWith(word)) || foldPlural(word) === folded);
}
function categoryKeywords(category: string) {
    return [...new Set(words(category).map(foldPlural).filter(word => word.length >= 3 && !STOPWORDS.has(word)))];
}
function categoryBonus(category: string | undefined, description: string[]) {
    if (!category)
        return 0;
    const keys = categoryKeywords(category);
    if (!keys.length)
        return 0;
    const desc = description.map(foldPlural);
    const overlap = keys.some(key => desc.some(word => word === key || word.startsWith(key) || (word.length >= 4 && key.startsWith(word))));
    return overlap ? CATEGORY_RELEVANCE_WEIGHT : 0;
}
/** Nutrient rows with a numeric amount. Null when the record does not carry foodNutrients. */
function coverageCount(food: Record<string, unknown>) {
    const nutrients = food.foodNutrients;
    if (!Array.isArray(nutrients))
        return null;
    return nutrients.filter(row => !!row && typeof row === 'object' && typeof (row as { amount?: unknown }).amount === 'number').length;
}
/**
 * Dataset is only a tie-break. This scorer had no dataset preference before;
 * Foundation sorts ahead of SR Legacy only when the score and the coverage
 * count are equal, and fdcId ascending decides any remaining tie.
 */
function datasetRank(dataType: string | null) {
    if (dataType === 'Foundation')
        return 0;
    if (dataType === 'SR Legacy')
        return 1;
    return 2;
}
export interface Suggestion {
    fdcId: unknown;
    description: string;
    dataType: string | null;
    score: number;
    /** Fields-present count when foodNutrients is present; otherwise null. */
    coverage: number | null;
}
export function suggestCandidates(entry: Pick<ManifestEntry, 'name' | 'aliases'> & { category?: string }, foods: Record<string, unknown>[], max = 20): Suggestion[] {
    const tokens = suggestionTokens(entry);
    const phrases = synonymPhrases([entry.name, ...(entry.aliases || [])]);
    return foods
        .map(food => {
            const description = String(food.description || '');
            const descWords = words(description);
            const tokenScore = tokens.filter(token => tokenHits(token, descWords)).length
                + phrases.filter(phrase => phraseHits(phrase, descWords)).length;
            // A category overlap never creates a hit by itself.
            if (tokenScore <= 0)
                return null;
            return {
                fdcId: food.fdcId,
                description,
                dataType: typeof food.dataType === 'string' ? food.dataType : null,
                score: tokenScore + categoryBonus(entry.category, descWords),
                coverage: coverageCount(food),
            };
        })
        .filter((candidate): candidate is Suggestion => candidate !== null)
        .sort((a, b) => b.score - a.score || (b.coverage ?? -1) - (a.coverage ?? -1) || datasetRank(a.dataType) - datasetRank(b.dataType) || Number(a.fdcId) - Number(b.fdcId))
        .slice(0, Math.max(1, max));
}
/**
 * Uses the per-record audit path, never the strict reader: the real Foundation
 * release has records the parser rejects, and those are skipped and counted
 * (by id only) instead of aborting the search.
 */
export async function suggestFromBulk(file: string, pin: DatasetPin, entry: Pick<ManifestEntry, 'name' | 'aliases'>, max = 20) {
    const audit = await auditPinnedBulk(file, pin);
    return { candidates: suggestCandidates(entry, audit.foods, max), skippedRecords: audit.failures.length, skippedFdcIds: audit.failures.map(f => f.fdcId) };
}
