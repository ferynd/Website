# Population batch unresolved-220 import (#63)

This import adds **3 completed profiles** to the curated catalog (594 published before, 597 after). It is the import half of the [unresolved-220 refined audit](unresolved-220-refined-audit.md) over the remaining 220 unresolved generic catalog ids. Evidence is from the three pinned USDA bulk files: Foundation 2026-10-29, SR Legacy 2018-04, and FNDDS 2021-2023. The official public zips were downloaded to a directory outside the checkout, and all six SHA-256 hashes matched `scripts/nutrition/researchConfig.ts`. No FDC API call, no API key, no Drive fetch, no production write, and no write-flag flip. Matching kept the documented-attributes rubric James adopted in issue #215 on 2026-11-10, and accepted a missing title word only when USDA standard preparation methodology and the parsed nutrient values confirmed that word with zero contradiction. Identity guards stayed in place: no superclass or neighbor standing in for the named identity, no branded SKU standing in for a generic profile, no added salt for a no-added-salt target, no wrong fat percentage, no ambiguous cultivar or enrichment split, and no record missing core nutrients. Borderline matches stay unresolved in the audit. The 123 branded items were not reviewed. Both write flags stay false. There was no Firestore or rules change. The pinned files, the job store, and the staging runs stayed outside the checkout. This report holds no nutrient values beyond aggregate coverage counts.

Related: [unresolved-220 refined audit](unresolved-220-refined-audit.md) · [rubric-refinement policy audit](rubric-refinement-policy-audit.md) · [rubric-refinement import](population-batch-rubric-refinement-import.md) · [FNDDS dry-run](fndds-2021-2023-dry-run.md) · [research pipeline](research-pipeline.md) · [catalog integrity (V4)](catalog-integrity-verification.md)

## Scope

This pass re-searched all 220 remaining unresolved generic ids against the three pinned files under the refined rubric from PR #271, then imported only the 3 clear matches.

| Pool | Reviewed | Imported | Keep unresolved |
| --- | ---: | ---: | ---: |
| Remaining unresolved generic ids | 220 | 3 | 217 |

## Review rule

Each id was searched against the full pinned files. A record was accepted only when the named identity matched, energy, protein, carbohydrate, total fat, and sodium were present, and any missing title word was confirmed by USDA methodology and by the parsed values, with no contradiction. The three accepts are named records that earlier passes missed or held on a title-literal reading: FNDDS `Snowpeas, raw`; FNDDS `Egg, white, cooked, no added fat`; and SR Legacy `Pork sausage, link/patty, unprepared`. Reviewer of record: `grok-63-unresolved-220`.

## Imported profiles (3)

| Manifest id | Source | FDC ID | Description | Coverage |
| --- | --- | ---: | --- | --- |
| chicken-egg-white-cooked-without-added-fat | FNDDS 2024-10-31 | 2707170 | Egg, white, cooked, no added fat | 37/67 |
| pork-sausage-fresh-raw | SR 2018-04 | 172934 | Pork sausage, link/patty, unprepared | 43/67 |
| snow-pea-raw | FNDDS 2024-10-31 | 2709806 | Snowpeas, raw | 37/67 |

Identity notes carried on the match-table entries: cooked egg white is the named no-added-fat FNDDS record, with fat 0.0 g and salt disclosed; unprepared pork sausage is the raw as-sold fresh sausage, and the reduced-fat and pan-fried siblings are unused; named raw snowpeas are the recovery cure for a snow-pea-specific record, with mapping from edible-podded peas disclosed. Sugar snap pea stays unresolved.

All 3 passed the preflight: record present, description verbatim, five core fields present, and no row over the registry per-100 g hard maxima.

## Pipeline record

- **checksums:** Foundation archive `dd414cc9…c579`, extracted `990e7731…58a1`; SR Legacy archive `0fe8ae48…38ef`, extracted `70d4235a…0129`; FNDDS archive `dfb06ae7…f3eb`, extracted `surveyDownload.json` `2e7eb9fd…b808`. All six matched the repo pins.
- **run:** service layer on a fresh store outside the checkout, batch `rb-6f2d69e99c15504c443575e4`, pass `rp-ccd0162498e7703a7147299b`, release `2018-04+2024-10-31` (each job stamped with its own match-entry release). Indexes: Foundation 414 of 424 records (the 10 known blocked records reported, not fatal), SR Legacy 7,793 of 7,793, FNDDS 5,432 of 5,432. The 3 reviewed ids were enqueued specifically, not by `plan`. All 3 reached `needs_review`, validated with 0 errors and 0 warnings, and were hash-approved by reviewer `grok-63-unresolved-220`.
- **portions:** FNDDS `portionDescription` is parsed into household units. Snow pea `cup` resolves to 65 g, `portion` to 33 g, and the parsed `1 snow pea` unit `snow` to 3 g. Cooked egg white `cup` resolves to 135 g, `portion` to 33 g, and `egg` to 33 g. Numeric USDA portion codes are not published. Foundation and SR Legacy portion parsing is unchanged.
- **staging:** two staging runs byte-identical (12 files, tree SHA-256 `48c186e6e4cd314719c972ab079a6be589f25f4eb12b3254360c2b1805f182e6`). A full pipeline rerun created no duplicates (3 jobs, 3 unique job keys before and after), and a post-rerun staging was byte-identical.
- **V4:** combined catalog 597 profiles, 0 defects; `verifyAppendOnly(published, combined)` against the main catalog of 594: **0 defects, preserved = 594, added = exactly the 3 imported ids**; combine rerun identical. The written shipped directory reread with 0 defects.
- **coverage:** 201 cells, 117 resolved, 84 unknown, 0 unexamined; measured 27, calculated 7, source_reported 78, assumed_zero 5. Derived `fiberWeightedLegacy` is excluded. No core field missing in any imported profile.
- **count pins:** 594 to 597 in `scripts/nutrition/catalogIntegrity.test.ts` and `public/tools/CalorieTracker/nutrition/ingredientCatalog.test.js`.
- **match table:** 594 to 597. The previous 594 entries are an unchanged prefix.

## Still unresolved (217)

These ids have no reviewed match entry. Per-item evidence and grouped cure paths are in the [unresolved-220 refined audit](unresolved-220-refined-audit.md). They stay unpublished and are explicit blocked work.

The 147 remaining held items and the 123 branded items were not reopened.
