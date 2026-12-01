# Population batch FATS: import report (#63, held-fats retry: beef tallow and lard)

Prepared: 2026-12-01. Base: `main` at `6a1b3fd` (PR #249). Authority: James's 2026-11-10 standing approval for the #63 population waves and batch imports, the ChatGPT third-pass adjudication in issue #215 (2026-11-11/12), PR #248 (merged 2026-11-13), which raised the registry per-100 g kcal hard maximum from 900 to 910 and made values above 900 review-flagged instead of rejected, and James's 2026-12-01 direction to resume this work. The adjudication gave 326 APPROVED source-identity pairs, 185 HELD, 21 REJECTED pairings, and 184 UNRESOLVED. APPROVED means source identity only. It is subject to exact pinned USDA row replay, field provenance, the five-core-field preflight, and the V4 append-only checks, and it is not an import approval by itself. This PR ran the full pipeline, and it still needs its own independent review at its exact head before merging.

This batch is the retry of the only two H-lane holds: `beef-tallow-as-sold` (approved-326 position 100, held in H4) and `lard-as-sold` (position 108, held in H5). Both were held solely as registry-cap pipeline rejections: each pinned record reports 902 kcal per 100 g, over the former 900 kcal hard maximum. Nothing else about either pair was ever in question; both passed the join, the pinned-record checks, and the five-core-field preflight in their H batches and again here. **2 were attempted and 2 are published**: the curated catalog goes from 467 to **469** profiles. With this batch, all 326 third-pass APPROVED pairs are published and the H lane has no holds left. Both write flags stay false. There was no live call, no FDC API key, no Gemini or paid API call, and no Firestore or rules change. The pinned dataset files, the job store, and the staging runs stayed outside the checkout. Apart from the flagged 902 kcal energy values and the core source-zero rows, this report holds no nutrient values, only aggregate coverage counts.

Related: [H14 import report](population-batch-h14-import.md) · [H5 import report](population-batch-h5-import.md) · [H4 import report](population-batch-h4-import.md) · [H1 import report](population-batch-h1-import.md) · [catalog integrity (V4)](catalog-integrity-verification.md) · [population playbook](population-playbook.md) · [research pipeline](research-pipeline.md)

## Outcome summary

| Measure | Count |
| --- | ---: |
| Ids attempted (held-fats batch) | 2 |
| Joined verdict to candidate entry and verified against the pinned record | 2 |
| Passed the five-core-field preflight | 2 |
| Passed the registry per-100 g hard-maximum check (910 kcal) | 2 |
| Carrying the above-900 review flag, acknowledged at review | 2 |
| Rejected at import (pipeline rejection, held) | 0 |
| Reviewed match entries for this batch in the table | 2 |
| Profiles validated, approved, staged, and imported | **2** |
| from SR Legacy 2018-04 | 2 |
| from Foundation 2026-10-29 | 0 |
| Validation warnings acknowledged with a documented reason | 2 |
| Source-match table entries after this import | 469 (was 467) |
| Catalog profile count after this import | **469** (was 467) |

Store and batch identifiers: store `~/workspace/private-data/fatsstore-import` (never `/tmp`), parent batch id **`rb-a8a6a82f98ba237a08d6383f`** (derived over the 2 attempted ids), pass id `rp-57643dcc4103ab6ae8d873bd`, source release `2018-04`, reviewer `pumpkin-fats-import`.

Pinned files: SR Legacy 2018-04 `70d4235a…0129` and Foundation 2026-10-29 `990e7731…58a1`, the same extracted-file SHA-256 pins as A1 to H14. Indexing found 7,793 SR Legacy records (0 skipped) and 414 of 424 Foundation records (10 blocked Foundation records with non-numeric amounts, reported and not fatal, per the audit-path indexing from PR #213; neither is a source for this batch).

## Exact-set gate

The two pairs were re-verified before any match-table edit, against the same cross-validated approved-326 file used in H1 to H14 (326 unique targetIds, all joined exactly to original candidate entries when the lane ran):

- `beef-tallow-as-sold` is approved-file position 100 and `lard-as-sold` is position 108, matching the H4 and H5 reports that recorded their holds.
- Each pair joins on targetId and fdcId to its original candidate entry in bundle `gemini-bundle-2026-11-11-68e79c05f0c7` (dataset `sr-legacy`, release `2018-04`, verbatim descriptions "Fat, beef tallow" and "Lard"), and the approved file's dataset, release, fdcId, and description agree with the candidate entry for both.
- Neither id had a match entry before this batch; the base table had 467 entries. Neither source record is used by any existing entry.

The match table now has 469 entries, and the 467 existing entries are a byte-unchanged prefix (the diff is insertions only). Each entry's stateEvidence carries the pinned-record facts (NDB number, portions, the pure rendered fat composition, the uncoded source-zero core rows, the NC-coded 902 kcal energy row, and the PR #248 cap history) and the competing records that are not this product: for tallow, lard (171401) and the beef tallow and cottonseed frying shortening blend (173567); for lard, beef tallow (171400) and the household (172327) and industrial (173566) lard and vegetable oil shortening blends. All 5 competing fdcIds cited in the boundaries exist in the pinned files with the cited descriptions. Each rationale carries the approved pair rationale verbatim, the provenance line (Gemini third-pass proposal, bundle 2 plus the 21 chunked batches; adjudicated APPROVED in the ChatGPT third-pass adjudication, issue #215, 2026-11-11/12; held in its H batch solely as a registry-cap pipeline rejection; retried after PR #248), the source bundle and approved-file position, and the pinned-record verification. The approved rationales are source-identity sentences with no condition beyond source identity, so no verdict condition needed separate confirmation from the pinned record. The candidate entries carry no conflict notes.

## Preflight (five core fields)

Both ids passed the join (targetId plus fdcId against the original candidate entry) and the pinned-record checks (record present in the named dataset, matching dataType, verbatim description). All five core fields (energy row 1008, protein, carbohydrate by difference, total fat, sodium) are present directly in each pinned record.

Three core values per record are source zeros (protein, carbohydrate, sodium). They are the source's own rows, so they count as present, as in the H1, H2, H5, H10, H12, H13, and H14 source-zero precedents, and they are documented in each entry's stateEvidence:

| Id | Source | Protein / carbohydrate / sodium row derivation codes | Q-004 status |
| --- | --- | --- | --- |
| beef-tallow-as-sold | SR 171400 | none / none / none | source_reported |
| lard-as-sold | SR 171401 | none / none / none | source_reported |

None is Z-coded, so none is `assumed_zero`. Energy in both records is NC-coded, so it is `calculated` under Q-004.

Before any match-table edit, every row of each pinned record was also checked against the registry's per-100 g hard maxima as amended by PR #248 (kcal 910, g 100, mg 100,000, mcg 100,000,000; `hardMaxFor` in `nutrientRegistry.js`). No row is above a cap. The energy row of each record (902 kcal) is above the 900 review threshold and at or under the 910 hard maximum, so it takes the review-flagged path PR #248 created, and the flag is discharged by the documented warning acknowledgement at review below, not by altering the value.

| Approved position | Id | Source | Preflight | Outcome |
| ---: | --- | --- | --- | --- |
| 100 | beef-tallow-as-sold | SR Legacy 171400 | pass (3 uncoded source-zero core rows; energy 902 review-flagged) | imported |
| 108 | lard-as-sold | SR Legacy 171401 | pass (3 uncoded source-zero core rows; energy 902 review-flagged) | imported |

## Pipeline run and validation

The jobs were enqueued for the explicit 2-id list (no `plan`) and ran through the research service layer (`createFileResearchStore` plus `createResearchService`, the layer the CLI uses) against both pinned datasets, indexed once into a fresh store. There was one prepare pass on one store, and no aborted run.

The prepare pass validated 2 with 0 errors and 1 warning each, the same warning for both: "Nutrient calories value 902 requires review (exceeds reviewAbove)". Each warning was acknowledged with a documented reason (the pinned record's own NC-coded energy value for a pure rendered fat at 100 g total fat per 100 g; PR #248's review-flagged path; the value carried untruncated). The review packets showed no identity mismatch. Both jobs were hash-approved by review content hash (reviewer `pumpkin-fats-import`); their approved hashes equal their review packet content hashes (2 of 2 hash-bound approved).

## Field coverage of the imported profiles

Coverage is counted on the 2 imported profiles only, over their 134 quality-tracked fields (67 each):

| Measure | Count |
| --- | ---: |
| Cells | 134 |
| Resolved | 79 |
| Unknown | 55 |
| Unexamined | 0 |

Quality status counts under the Q-004 derivation policy: measured 1, calculated 4, source_reported 70, assumed_zero 4 (all numeric 0, all Z rows replayed directly), unknown 55. Unknown gaps: not reported by source 49, definition mismatch 4, partial components 2. Per profile: beef tallow 39 resolved of 67, lard 40 of 67. No core field is missing, and no type faults were found. Energy in both profiles comes from the record's classic energy row (1008). A field replay against the pinned rows checked 77 values with 0 mismatches (value and derivation code). One deterministic representation per profile is identified in field provenance and was not replayed as a source row: `fiber` as `same_as:fiberTotal`.

## Imported profiles (completed imports)

beef-tallow-as-sold, lard-as-sold.

## V4 cumulative proof

The published base was a frozen copy of main at `6a1b3fd`, taken from the checkout's curated directory before any change: 273 files, tree SHA-256 `8ac26beb…a253`. It has 467 profiles (112 variant shards, 160 search shards, 1,067 search entries, 467 revisions) and 0 defects. The staged set has 2 profiles and 0 defects. `combineCatalogs(published, staged)` gave 469 profiles (112 variant shards, 160 search shards, 1,070 search entries, 469 revisions). `verifyCatalog` on the combined catalog found 0 defects. `verifyAppendOnly(published, combined)` found 0 defects, preserved 467, and added exactly `beef-tallow-as-sold` and `lard-as-sold`. Recombining the combined catalog with the staged set reproduced it identically, so a rerun creates no duplicates. The combined catalog was written to `public/shared/nutrition/catalog/nutrition-curated/` (5 shard files removed, 6 written including the manifest, 267 unchanged; 273 files on disk). A reread of the written directory is identical to the combined catalog.

## Idempotency and determinism

The two staging runs, into two fresh directories under `~/workspace/private-data/fatsstore-import/` (`stage-a`, `stage-b`), are byte-identical: 6 files each, tree SHA-256 `b023c43ec302f14d09a0915960b17812f6f63b52f1b0c8b02d18af79f557c1ce` for both. A full pipeline rerun (enqueue and run both ids again) left the store at 2 jobs, 2 unique job keys, and 2 unique manifest ids, so it created no duplicates. A combine rerun is identical to the first combine.

## Count pins

Both shipped-catalog count pins move from 467 to 469 in this PR: `public/tools/CalorieTracker/nutrition/ingredientCatalog.test.js` (`shipped.profileCount`) and `scripts/nutrition/catalogIntegrity.test.ts` (shipped `profileCount`, `variantIds` length, self append-only `preserved`, and the CLI summary `profileCount`; the batch-history comment there is extended with this batch). A search of the tracked `public/`, `scripts/`, `tests/`, `app/`, and `components/` sources outside the catalog data found no other test pinning the catalog count of 467.

## Pipeline rejections and holds

None in this batch. Both ids were imported. Neither failed the join, the pinned-record checks, the five-core-field preflight, the registry hard-maximum check, validation, review, staging, or V4.

## Third-pass reconciliation after this batch (H lane fully closed)

All 326 third-pass APPROVED pairs have now been attempted, in file order, across H1 to H14 plus this held-fats batch, and **all 326 are published**. No approved pair remains unattempted and no H-lane hold remains. The 185 HELD, 21 REJECTED, and 184 UNRESOLVED third-pass verdicts got nothing. The bundle-1 Q-018 lane is closed (98 published, 2 held; see the [G4 report](population-batch-g4-import.md)).

## Blocking issues

None for this batch. The registry decision the H4, H5, and H14 reports waited on was made by PR #248 (hard maximum 910, review above 900) and is now fully discharged: both records are imported at their pinned 902 kcal values, untruncated, with the review flag acknowledged on the record.

The ladder stays at 25 (ANSWER Q-020: G1 was not a clean 25/25, and Q-021 does not advance it either).

## Re-run instructions

Re-running the pipeline for the same ids against the published 469-profile catalog creates no duplicates. The jobs are hash-bound to the same match entries, staging reproduces the same bytes, and `combineCatalogs` plus `verifyAppendOnly` return the same combined catalog with 0 defects. The driver scripts are kept outside the checkout under `~/workspace/private-data/fats-scripts/` (adapted from `h14-scripts/`): preflight (join, five-core-field check, registry hard-maximum check), evidence and match-table append, the pipeline driver, and V4 verification (with the field replay). The acknowledgement file is `~/workspace/private-data/fatsstore-import/acks.json` (the 902 kcal review-flag acknowledgement for each id, with its documented reason).
