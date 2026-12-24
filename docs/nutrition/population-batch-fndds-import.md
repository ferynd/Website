# Population batch FNDDS import (#63, unresolved generic pool)

This import adds **6 completed profiles** to the curated catalog (501 published before, 507 after). It is the import half of the FNDDS 2021-2023 dry run over the 227 unresolved generic ids that remained after the recovery pass (A lane 30, Q-018 33, third pass 164, including the 19 never-attempted A-lane ids). Evidence is from the pinned USDA FNDDS 2021-2023 bulk file only. The official public zip was downloaded to a directory outside the checkout, and its archive and extracted-file SHA-256 hashes matched the new pin in `scripts/nutrition/researchConfig.ts`. No FDC API call, no API key, no Drive fetch, no production write, and no write-flag flip. Matching used the documented-attributes rubric James adopted in issue #215 on 2026-11-10. Identity guards stayed in place: no superclass or neighbor standing in for the named identity, no branded SKU standing in for a generic profile, and raw/cooked, drained, and fat/sodium distinctions kept. Borderline matches stay unpublished proposals in the [dry-run report](fndds-2021-2023-dry-run.md). The 233 adjudication-held items and the 123 non-USDA-first items were not imported. Both write flags stay false. There was no Firestore or rules change. The pinned file, the job store, and the staging runs stayed outside the checkout. This report holds no nutrient values beyond aggregate coverage counts.

Related: [FNDDS dry-run](fndds-2021-2023-dry-run.md) · [recovery import](population-batch-recovery-import.md) · [research pipeline](research-pipeline.md) · [catalog integrity (V4)](catalog-integrity-verification.md)

## Scope

After the recovery import, the unresolved generic pool was 227. This pass dry-ran all 227 against FNDDS and imported only the 6 clear matches.

| Lane | Attempted | Imported | Proposal | Hold |
| --- | ---: | ---: | ---: | ---: |
| A | 30 | 1 | 3 | 26 |
| Q-018 | 33 | 2 | 2 | 29 |
| third-pass | 164 | 3 | 7 | 154 |
| Total | 227 | 6 | 12 | 209 |

The 19 never-attempted A-lane ids were included. None of them was a clear FNDDS match.

## Review rule

Each id was searched against the full pinned FNDDS file, not a six-candidate bundle. A record was accepted only when the material food-class attributes of the manifest identity are supported by the record or by USDA naming taxonomy, with no contradiction, and when energy, protein, carbohydrate, total fat, and sodium are present. Recipe or mapped-input derivation is disclosed on the match-table entry and in the dry-run report. Named records that still depend on an unresolved formulation, a superclass input, a neighbor input, or an undocumented drained/salt/fat/species attribute stayed proposals or holds. Reviewer of record: `grok-63-fndds`.

Named-record check requested by the 2026-12-23 audit: FNDDS **2707624 Bread, egg, Challah** and **2707646 Bread, sour dough** are both present. Challah is imported. Sourdough stays a proposal because the catalog identity is wheat sourdough and the FNDDS input is french or vienna bread that includes sourdough.

## Imported profiles (6)

| Manifest id | Source | FDC ID | Description | Coverage |
| --- | --- | --- | --- | --- |
| challah-as-sold | FNDDS 2024-10-31 | 2707624 | Bread, egg, Challah | 37/67 |
| brioche-as-sold | FNDDS 2024-10-31 | 2707682 | Brioche | 37/67 |
| pomegranate-juice-100-percent-ready-to-drink | FNDDS 2024-10-31 | 2709330 | Pomegranate juice, 100% | 37/67 |
| paneer-as-sold | FNDDS 2024-10-31 | 2705740 | Cheese, paneer | 37/67 |
| pepperoni-as-sold | FNDDS 2024-10-31 | 2706185 | Pepperoni, NFS | 37/67 |
| rice-paper-wrappers-as-sold | FNDDS 2024-10-31 | 2708166 | Rice paper | 37/67 |

Identity notes carried on the match-table entries: challah is the named untoasted FNDDS challah record, mapped from SR Bread, egg; brioche is the named FNDDS brioche record, recipe-derived; 100% pomegranate juice is the named FNDDS 100% juice record, mapped from bottled juice, which was the A1 cure; paneer is the named FNDDS paneer record, recipe-derived from whole milk and vinegar; pepperoni uses the unqualified FNDDS pepperoni record, with reduced-fat and reduced-sodium siblings unused; rice paper wrappers use the named FNDDS rice paper record, recipe-derived from tapioca, rice flour, salt, and water.

All 6 passed the preflight: record present, description verbatim, five core fields present, and no row over the registry per-100 g hard maxima.

## Pipeline record

- **checksums:** FNDDS archive `dfb06ae7…f3eb`, extracted `surveyDownload.json` `2e7eb9fd…b808`. Both matched the new repo pin. Foundation 2026-10-29 and SR Legacy 2018-04 hashes still match their existing pins.
- **run:** service layer on a fresh store outside the checkout, batch `rb-3d76680835f5ea26d1b21b84`, pass `rp-c51441ab0f6f41670becc09a`, release `2024-10-31`. Index: FNDDS 5,432 of 5,432 records. All 227 ids were enqueued: the 6 reviewed ids reached `needs_review`, validated with 0 errors and 0 warnings, and were hash-approved by reviewer `grok-63-fndds`; the 221 unreviewed ids blocked at matching with `match_not_found`.
- **portions:** FNDDS `portionDescription` is parsed into household units. The six published profiles use `fl oz`, `cup`, `slice`, `piece`, `wrapper`, `cubic inch`, and `portion`, with size or preparation qualifiers where more than one portion shares a unit. Pomegranate juice resolves `toGrams(1, 'fl oz', '', conversions, 'ready-to-drink')` to the NFS 31 g weight. Numeric USDA portion codes are not published.
- **staging:** two staging runs byte-identical (16 files, tree SHA-256 `a77eb1142dbfdd8a5472700d8725e95ca48a43ce5fa9b18b9a792dbd65207075`). A full pipeline rerun created no duplicates (227 jobs, 227 unique job keys before and after), and a post-rerun staging was byte-identical. This restage replaces the first FNDDS publish, whose conversions used `unit: "undetermined"` and the numeric portion code.
- **V4:** combined catalog 507 profiles, 0 defects; `verifyAppendOnly(published, combined)` against the main catalog of 501: **0 defects, preserved = 501, added = exactly the 6 imported ids**; combine rerun identical. The written shipped directory reread with 0 defects.
- **coverage:** 402 cells, 222 resolved, 180 unknown, 0 unexamined; measured 0, calculated 0, source_reported 222, assumed_zero 0. No core field missing in any imported profile. FNDDS nutrient rows are uncoded, so every resolved value is `source_reported`. Nutrient values are unchanged from the first FNDDS publish.
- **count pins:** 501 to 507 in `scripts/nutrition/catalogIntegrity.test.ts` and `public/tools/CalorieTracker/nutrition/ingredientCatalog.test.js`.
- **match table:** 501 to 507. The previous 501 entries are an unchanged prefix.

## Still unresolved (221)

These ids have no reviewed match entry. The deterministic pass blocked every one at matching with `match_not_found`. Twelve of them are unpublished proposals; 209 are holds. Per-item evidence is in the [FNDDS dry-run report](fndds-2021-2023-dry-run.md). They stay unresolved and are explicit blocked work.

The 233 held items and the 123 non-USDA-first items were not re-adjudicated. FNDDS would help a held generic item only when a named survey record documents the attribute that caused the hold. Named 100% apple, grape, and pineapple juices exist in FNDDS and were not reviewed for import here. Cooked FNDDS foods often add salt, so they would not cure a no-added-salt hold. FNDDS does not replace a manufacturer label for a branded SKU.
