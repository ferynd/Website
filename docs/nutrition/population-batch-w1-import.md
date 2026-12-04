# Population batch W1 import (#63, unresolved pool wave 1)

This import adds **4 completed profiles** to the curated catalog (469 published before, 473 after). It is the first wave of the 259-item unresolved pool, run under James's named-wave approval of 2026-12-03 (issue #252): the first 25 unresolved ids in manifest order, evidence from the pinned USDA files only, no live pulls, no FDC API key, $0. Twenty-one ids stay unresolved, with the candidates considered and the reason each failed recorded below. Both write flags stay false. There was no Firestore or rules change. The pinned dataset files, the job store, and the staging runs stayed outside the checkout. This report holds no nutrient values beyond the aggregate coverage counts and the core-field summary of the imported profiles.

## Pool reconciliation (how the 25 were fixed)

The unresolved pool was rebuilt from the recorded lane outcomes before any table edit:

| Source | Unresolved | Basis |
| --- | --- | --- |
| A lane (A1-A3 import reports) | 30 | The "Still unresolved" tables of the A2 (10) and A3 (9) import reports plus the A1 report's 11 |
| Bundle 1 (Q-018) | 45 | `docs/nutrition/adjudications/q018-gemini-200-verdicts.json`, decision UNRESOLVED (counts: 100 APPROVED, 48 HELD, 7 REJECTED, 45 UNRESOLVED) |
| Third pass | 184 | The ChatGPT adjudication files in the project Drive folder linked from issue #215 (716-item master manifest and the 390 blocked cases) |

The three lane sets are disjoint, none of the 259 is in the published match table, and every id is in the manifest: pool = 259, matching the recorded pool size. Wave 1 is the first 25 of the pool in the manifest order of `docs/nutrition/ingredient-catalog.json`.

Drive-file verification note: the SHA-256 values recorded in issue #215 for the adjudication files do not match the bytes the Drive connector serves (the same serialization discrepancy the H1 lane documented for the approved-pairs file), so the content was cross-validated structurally instead: the master file lists exactly 716 unique target ids with verdict counts 326 APPROVED / 185 HELD / 21 REJECTED / 184 UNRESOLVED; the blocked file holds exactly the 390 non-approved cases with per-item reasons; the approved file's 326 (targetId, fdcId) pairs are identical to the local cross-validated `approved-326.json` the H lanes imported from; blocked and approved partition the 716 with no overlap.

## Review rule applied

Each of the 25 ids was searched against the full pinned files (Foundation 2026-10-29 and SR Legacy 2018-04) directly, not just the candidates its original research bundle offered. An id was accepted only with an exact documented-attributes match: same product, form, and state as the manifest entry, the pinned record's verbatim description as evidence, and all five core fields (energy, protein, carbohydrate, total fat, sodium) traceably present in the pinned record (a validated source zero counts). Anything ambiguous, contested, or short on a core field stayed unresolved. Pumpkin is the reviewer of record (`pumpkin-w1-import`); Codex reviews this PR independently.

## Imported profiles (4)

| Manifest id | Source | FDC ID | Description | Coverage |
| --- | --- | --- | --- | --- |
| distilled-spirit-unflavored-40-percent-abv-ready-to-drink | SR Legacy 2018-04 | 174815 | Alcoholic beverage, distilled, all (gin, rum, vodka, whiskey) 80 proof | 41/67 |
| distilled-spirit-unflavored-50-percent-abv-ready-to-drink | SR Legacy 2018-04 | 173664 | Alcoholic beverage, distilled, all (gin, rum, vodka, whiskey) 100 proof | 35/67 |
| wine-red-dry-ready-to-drink | SR Legacy 2018-04 | 173190 | Alcoholic beverage, wine, table, red | 40/67 |
| wine-white-dry-ready-to-drink | SR Legacy 2018-04 | 174837 | Alcoholic beverage, wine, table, white | 40/67 |

Identity notes: 80 proof is exactly 40% ABV and 100 proof is exactly 50% ABV, and each record's own alcohol row (33.4 g and 42.5 g per 100 g) matches its stated strength; the all-spirits records are the unflavored generic, while the single-spirit records (rum, vodka) are subsets and the other proof records are different strengths. The table wines are the dry generic class in this dataset (carbohydrate 2.61 g and 2.6 g per 100 g); the dataset records its sweet counterparts separately as dessert and late-harvest wines, and the varietal records are cultivar-specific. The match-table entries carry the full boundary lists.

All four passed the preflight: record present in the pinned file, description verbatim, five core fields present, no row over the registry per-100 g hard maxima. Core-field quality under the Q-004 policy: both spirits take NC-coded (calculated) energy with uncoded source zeros for protein, carbohydrate, and fat; both wines take an A-coded (measured) zero for fat and A-coded sodium.

## Pipeline record

- **run:** service layer on a fresh store, batch `rb-bdc50489f6e9a615360d9fe0`, pass `rp-91a35db2b233596e01113202`, release 2018-04. Indexes: Foundation 414 of 424 records (the 10 known blocked records reported, not fatal), SR Legacy 7,793 of 7,793. All 25 ids were enqueued: the 4 reviewed ids reached `needs_review` and were valid with 0 errors and 0 warnings; the 21 unreviewed ids blocked at matching with `match_not_found`, the fail-closed behavior.
- **approval:** hash-bound, reviewer `pumpkin-w1-import`, no warnings to acknowledge.
- **staging:** two staging runs byte-identical (tree SHA-256 `111f678a6df76790f03f0111e7f664e29dda5fbf1a96551235d4154b987c0684`, 13 files each). A full pipeline rerun created no duplicates (25 jobs, 25 unique job keys before and after).
- **V4:** combined catalog 473 profiles, 0 defects; `verifyAppendOnly(published, combined)`: **0 defects, preserved = 469, added = exactly the 4 imported ids**; combine rerun identical.
- **replay:** 152 non-null profile fields re-derived from the pinned records, 0 value mismatches, 0 derivation-code mismatches.
- **coverage:** 268 cells, 156 resolved, 112 unknown, 0 unexamined; measured 43, calculated 12, source_reported 87, assumed_zero 14. No core field missing in any imported profile; no type faults.
- **count pins:** 469 to 473 in `scripts/nutrition/catalogIntegrity.test.ts` and `public/tools/CalorieTracker/nutrition/ingredientCatalog.test.js`.

## Still unresolved (21)

These ids have no reviewed match entry, and the deterministic pass blocked every one at matching with `match_not_found`. They stay in the unresolved pool (255 remain after this wave) and are explicit blocked work, not permanent exclusions.

| Manifest id | Candidates considered | Reason and cure |
| --- | --- | --- |
| aromatic-bitters-ready-to-drink | none | No bitters record exists in either pinned file. Cure: a supplemental source or product label. |
| beer-india-pale-ale-ready-to-drink | SR 168746 (beer, regular, all), 168749 (beer, light), 171906 (beer, higher alcohol) | No IPA record; beer style is not distinguished by the generic records. Cure: an IPA-specific source. |
| beer-stout-ready-to-drink | same beer records as above | No stout record. Cure: a stout-specific source. |
| elderflower-liqueur-ready-to-drink | SR 173665, 175097, 175098 (coffee liqueurs), 173168 (creme de menthe) | The only liqueur records are coffee liqueurs and creme de menthe; none is an elderflower liqueur. Cure: an elderflower liqueur source or label. |
| maraschino-liqueur-ready-to-drink | SR 167766 (maraschino cherries), coffee liqueurs | No maraschino liqueur record. Cure: a source or label. |
| orange-liqueur-ready-to-drink | SR 173168 (creme de menthe), coffee liqueurs | No orange liqueur record. Cure: a source or label. |
| vermouth-dry-ready-to-drink | none | No vermouth record exists in either pinned file. Cure: a supplemental source. |
| vermouth-sweet-ready-to-drink | none | No vermouth record exists in either pinned file. Cure: a supplemental source. |
| wine-port-ready-to-drink | SR 173176 (wine, dessert, sweet), 175112 (wine, dessert, dry) | The dessert wine records do not document port identity or fortification (their alcohol, 15.3 g per 100 g, is consistent with a fortified strength, but strength alone does not establish that either record is a port). Cure: a port-specific record or fortification evidence. |
| wine-sparkling-brut-ready-to-drink | none (sparkling waters only) | No sparkling wine record. Cure: a supplemental source. |
| apple-cider-nonalcoholic-ready-to-drink | SR 173469 (cider vinegar), 174146 (branded hard cider) | Vinegar is a different product and the hard cider is alcoholic; no nonalcoholic cider record. Apple juice is a distinct catalog identity. Cure: a nonalcoholic cider record. |
| beetroot-juice-ready-to-drink | beet vegetable records only | No beet juice record. Cure: a supplemental source. |
| cola-diet-ready-to-drink | SR 174850 and 175099 (low calorie, cola or pepper-type), 171876 (saccharin), 174825 (branded ZEVIA cola) | The generic low-calorie records span a two-flavor category (cola or pepper-type) rather than cola alone, and the cola-specific one is a branded stevia product. Cure: a cola-specific diet record or a reviewed category decision. |
| ginger-beer-nonalcoholic-ready-to-drink | SR 174846 (ginger ale) | Ginger ale is a different, milder product than ginger beer. Cure: a ginger beer source. |
| kombucha-plain-ready-to-drink | none | No kombucha record. Cure: a source or label. |
| matcha-powder-dry | none | No matcha record; green tea records are brewed or instant forms, not powdered whole leaf. Cure: a source or label. |
| pear-juice-100-percent-ready-to-drink | SR 168186, 169940 (pear nectar) | Nectar is not 100% juice (the A1 pear precedent). Cure: a 100% pear juice record. |
| pomegranate-juice-100-percent-ready-to-drink | SR 167787 (pomegranate juice, bottled) | The candidate has all five core fields, but the pinned record carries no 100%-juice statement (no ingredients field), so the A1 cure (100%-juice verification) is still unmet. Cure: label or source evidence of 100% juice. |
| tonic-water-diet-ready-to-drink | SR 171869 (tonic water, regular) | Only the sweetened regular tonic exists. Cure: a diet tonic record. |
| water-purified-ready-to-drink | SR 174158 (water, bottled, generic), branded bottled waters, 173647 (tap water) | No record documents purification. Cure: a purified-water record or a reviewed generic decision. |
| brioche-as-sold | none | No brioche record exists in either pinned file. Cure: a brioche source or label, likely the non-USDA track. |

## Blocking issues

None for this batch. Pool arithmetic after this wave: the wave attempted 25 ids (21 bundle 1, 4 A lane) and imported 4 (all bundle 1: the two distilled spirits and the two wines); the 4 A-lane ids in the wave (apple cider, ginger beer, pear juice, pomegranate juice) all stay unresolved. Remaining unresolved pool: A lane 30, bundle 1 41, third pass 184; total 255.
