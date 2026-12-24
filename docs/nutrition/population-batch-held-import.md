# Population batch held-233 import (#63, Q-018 HELD and third-pass HELD)

This import adds **38 completed profiles** to the curated catalog (507 published before, 545 after). It is the import half of the held-233 audit over the 48 Q-018 HELD ids and the reconstructed 185 third-pass HELD ids. Evidence is from the three pinned USDA bulk files: Foundation 2026-10-29, SR Legacy 2018-04, and FNDDS 2021-2023. The official public zips were downloaded to a directory outside the checkout, and all six SHA-256 hashes matched `scripts/nutrition/researchConfig.ts`. No FDC API call, no API key, no Drive fetch, no production write, and no write-flag flip. Matching used the documented-attributes rubric James adopted in issue #215 on 2026-11-10. Identity guards stayed in place: no superclass or neighbor standing in for the named identity, no branded SKU standing in for a generic profile, and raw/cooked, drained/undrained, and added-salt/fat distinctions kept. Borderline matches stay unpublished proposals in the [held-233 audit](held-233-audit.md). The 123 branded items were not reviewed. Both write flags stay false. There was no Firestore or rules change. The pinned files, the job store, and the staging runs stayed outside the checkout. This report holds no nutrient values beyond aggregate coverage counts.

Related: [held-233 audit](held-233-audit.md) · [FNDDS import](population-batch-fndds-import.md) · [recovery import](population-batch-recovery-import.md) · [research pipeline](research-pipeline.md) · [catalog integrity (V4)](catalog-integrity-verification.md)

## Scope

After the FNDDS import, the unpublished usda-first pool was 484: 221 remaining unresolved, 233 adjudication-held, 2 import holds, 7 Q-018 rejects, and 21 third-pass rejects. This pass reviewed the 233 held ids against the full pinned files and imported only the 38 clear matches.

| Pool | Reviewed | Imported | Proposal | Hold |
| --- | ---: | ---: | ---: | ---: |
| Q-018 HELD | 48 | 8 | 0 | 40 |
| Third-pass HELD, reconstructed | 185 | 30 | 19 | 136 |
| Total | 233 | 38 | 19 | 176 |

## Review rule

Each id was searched against the full pinned files, not the six-candidate bundle that produced many of the original holds. A record was accepted only when the material food-class attributes of the manifest identity are supported by the record or by USDA naming taxonomy, with no contradiction, and when energy, protein, carbohydrate, total fat, and sodium are present. Recovery precedents used here: boiled beets accepted via the with-salt sibling contrast; boiled lentils accepted from USDA `cooked, boiled, without salt` for the drained unsalted catalog state; whole spice seeds accepted from USDA `Spices, X seed`; published milk as-sold defaults to vitamin A/D fortified; published fish `cooked, dry heat` maps to catalog `cooked-dry-heat-without-added-fat`; FNDDS 100% juice names document the 100% attribute. Absence of a variant qualifier is not treated as proof of the opposite, and added salt or a wrong fat percentage is not ignored. Reviewer of record: `grok-63-held-audit`.

## Imported profiles (38)

| Manifest id | Source | FDC ID | Description | Coverage |
| --- | --- | --- | --- | --- |
| adzuki-bean-boiled-drained-without-added-salt | SR 2018-04 | 173728 | Beans, adzuki, mature seeds, cooked, boiled, without salt | 33/67 |
| apple-juice-100-percent-ready-to-drink | FNDDS 2024-10-31 | 2709320 | Apple juice, 100% | 37/67 |
| asparagus-boiled-drained-without-added-salt | SR 2018-04 | 168390 | Asparagus, cooked, boiled, drained | 42/67 |
| black-bean-boiled-drained-without-added-salt | SR 2018-04 | 173735 | Beans, black, mature seeds, cooked, boiled, without salt | 41/67 |
| black-eyed-pea-boiled-drained-without-added-salt | SR 2018-04 | 173759 | Cowpeas, common (blackeyes, crowder, southern), mature seeds, cooked, boiled, without salt | 41/67 |
| chickpea-boiled-drained-without-added-salt | SR 2018-04 | 173757 | Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled, without salt | 41/67 |
| cod-atlantic-cooked-dry-heat-without-added-fat | SR 2018-04 | 171956 | Fish, cod, Atlantic, cooked, dry heat | 40/67 |
| cottage-cheese-4-percent-fat-as-sold | FD 2026-10-29 | 2346384 | Cottage cheese, full fat, large or small curd | 23/67 |
| cumin-whole-dried-seed | SR 2018-04 | 170923 | Spices, cumin seed | 38/67 |
| evaporated-milk-nonfat-as-sold | SR 2018-04 | 170878 | Milk, canned, evaporated, nonfat, with added vitamin A and vitamin D | 40/67 |
| fava-bean-boiled-drained-without-added-salt | SR 2018-04 | 173753 | Broadbeans (fava beans), mature seeds, cooked, boiled, without salt | 41/67 |
| flaxseed-oil-as-sold | SR 2018-04 | 167702 | Oil, flaxseed, cold pressed | 41/67 |
| grape-juice-100-percent-ready-to-drink | FNDDS 2024-10-31 | 2709325 | Grape juice, 100% | 37/67 |
| great-northern-bean-boiled-drained-without-added-salt | SR 2018-04 | 175191 | Beans, great northern, mature seeds, cooked, boiled, without salt | 33/67 |
| haddock-cooked-dry-heat-without-added-fat | SR 2018-04 | 174198 | Fish, haddock, cooked, dry heat | 41/67 |
| halibut-cooked-dry-heat-without-added-fat | SR 2018-04 | 174201 | Fish, halibut, Atlantic and Pacific, cooked, dry heat | 42/67 |
| hazelnut-raw-unsalted | FD 2026-10-29 | 2515375 | Nuts, hazelnuts or filberts, raw | 17/67 |
| ketchup-as-sold | SR 2018-04 | 168556 | Catsup | 41/67 |
| kidney-bean-boiled-drained-without-added-salt | SR 2018-04 | 173740 | Beans, kidney, all types, mature seeds, cooked, boiled, without salt | 41/67 |
| kiwifruit-gold-raw | SR 2018-04 | 168211 | Kiwifruit, ZESPRI SunGold, raw | 42/67 |
| mackerel-atlantic-cooked-dry-heat-without-added-fat | SR 2018-04 | 175120 | Fish, mackerel, Atlantic, cooked, dry heat | 34/67 |
| mahi-mahi-cooked-dry-heat-without-added-fat | SR 2018-04 | 171992 | Fish, mahimahi, cooked, dry heat | 34/67 |
| milk-low-fat-1-percent-as-sold | FD 2026-10-29 | 746772 | Milk, lowfat, fluid, 1% milkfat, with added vitamin A and vitamin D | 38/67 |
| milk-nonfat-as-sold | FD 2026-10-29 | 746776 | Milk, nonfat, fluid, with added vitamin A and vitamin D (fat free or skim) | 38/67 |
| mung-bean-boiled-drained-without-added-salt | SR 2018-04 | 174257 | Mung beans, mature seeds, cooked, boiled, without salt | 41/67 |
| navy-bean-boiled-drained-without-added-salt | SR 2018-04 | 173746 | Beans, navy, mature seeds, cooked, boiled, without salt | 42/67 |
| pecan-raw-unsalted | FD 2026-10-29 | 2346395 | Nuts, pecans, halves, raw | 25/67 |
| pineapple-juice-100-percent-ready-to-drink | FNDDS 2024-10-31 | 2709329 | Pineapple juice, 100% | 37/67 |
| pinto-bean-boiled-drained-without-added-salt | SR 2018-04 | 175200 | Beans, pinto, mature seeds, cooked, boiled, without salt | 42/67 |
| radish-red-raw | FD 2026-10-29 | 2747665 | Radishes, red, raw | 19/67 |
| sea-bass-cooked-dry-heat-without-added-fat | SR 2018-04 | 173694 | Fish, sea bass, mixed species, cooked, dry heat | 34/67 |
| split-pea-green-boiled-drained-without-added-salt | SR 2018-04 | 172429 | Peas, split, mature seeds, cooked, boiled, without salt | 41/67 |
| swordfish-cooked-dry-heat-without-added-fat | SR 2018-04 | 173704 | Fish, swordfish, cooked, dry heat | 41/67 |
| tilapia-cooked-dry-heat-without-added-fat | SR 2018-04 | 175177 | Fish, tilapia, cooked, dry heat | 42/67 |
| tuna-albacore-canned-oil-packed-drained | SR 2018-04 | 175157 | Fish, tuna, white, canned in oil, drained solids | 38/67 |
| tuna-yellowfin-cooked-dry-heat-without-added-fat | SR 2018-04 | 172006 | Fish, tuna, yellowfin, fresh, cooked, dry heat | 41/67 |
| walnut-english-raw-unsalted | FD 2026-10-29 | 2346394 | Nuts, walnuts, English, halves, raw | 25/67 |
| yellow-summer-squash-raw | FD 2026-10-29 | 2685569 | Squash, summer, yellow, includes skin, raw | 17/67 |

Identity notes carried on the match-table entries: FNDDS 100% apple, grape, and pineapple juices document the 100% attribute that the earlier SR unsweetened titles did not; boiled asparagus uses the unsalted USDA taxonomy contrast with the with-salt sibling 169313; boiled beans and split peas use the recovery lentil precedent that USDA `cooked, boiled, without salt` is the drained edible portion; cumin seed uses the published whole-seed spice precedent; Foundation full-fat cottage cheese documents 4% milkfat in all 10 inputs; gold kiwifruit is the USDA SunGold raw record, and published green kiwi already treats 168211 as a different variety; ketchup uses SR Catsup; albacore oil-packed drained uses USDA white tuna canned in oil, drained solids; Foundation raw nuts follow the published raw-nut unsalted convention; milk 1% and nonfat use the Q-010 fortified-as-sold default; fish dry heat uses the published dry-heat precedent.

All 38 passed the preflight: record present, description verbatim, five core fields present, and no row over the registry per-100 g hard maxima.

## Pipeline record

- **checksums:** Foundation archive `dd414cc9…c579`, extracted `990e7731…58a1`; SR Legacy archive `0fe8ae48…38ef`, extracted `70d4235a…0129`; FNDDS archive `dfb06ae7…f3eb`, extracted `surveyDownload.json` `2e7eb9fd…b808`. All six matched the repo pins.
- **run:** service layer on a fresh store outside the checkout, batch `rb-e4a52e4cfbf9dba64fbfd779`, pass `rp-343055e2406780a649936310`, release `2018-04+2024-10-31+2026-10-29` (each job stamped with its own match-entry release). Indexes: Foundation 414 of 424 records (the 10 known blocked records reported, not fatal), SR Legacy 7,793 of 7,793, FNDDS 5,432 of 5,432. All 233 held ids were enqueued: the 38 reviewed ids reached `needs_review`, validated with 0 errors, and were hash-approved by reviewer `grok-63-held-audit`; the 195 unreviewed ids blocked at matching with `match_not_found`. One warning was acknowledged: navy beans, fat classes sum 0.73 g exceeds total fat 0.62 g by more than 5%, a source-row inconsistency on the pinned SR record.
- **portions:** FNDDS `portionDescription` is parsed into household units. The three imported juices use `fl oz`, `portion`, and `container`, plus `bottle` on apple juice, with size or preparation qualifiers where more than one portion shares a unit. Each juice resolves `toGrams(1, 'fl oz', '', conversions, 'ready-to-drink')` to 31 g. Numeric USDA portion codes are not published. Foundation red radish has 0 portions, which the catalog allows.
- **staging:** two staging runs byte-identical (75 files, tree SHA-256 `047595a85eae0f7708e4804ad3a8c4d732f73e3515dcf0ef367793428c5f522a`). A full pipeline rerun created no duplicates (233 jobs, 233 unique job keys before and after), and a post-rerun staging was byte-identical.
- **V4:** combined catalog 545 profiles, 0 defects; `verifyAppendOnly(published, combined)` against the main catalog of 507: **0 defects, preserved = 507, added = exactly the 38 imported ids**; combine rerun identical. The written shipped directory reread with 0 defects.
- **coverage:** 2,546 cells, 1,381 resolved, 1,165 unknown, 0 unexamined; measured 312, calculated 145, source_reported 840, assumed_zero 84. No core field missing in any imported profile.
- **count pins:** 507 to 545 in `scripts/nutrition/catalogIntegrity.test.ts` and `public/tools/CalorieTracker/nutrition/ingredientCatalog.test.js`.
- **match table:** 507 to 545. The previous 507 entries are an unchanged prefix.

## Still held (195)

These ids have no reviewed match entry. The deterministic pass blocked every one at matching with `match_not_found`. Nineteen of them are unpublished proposals; 176 are holds grouped by cure path in the [held-233 audit](held-233-audit.md). They stay unpublished and are explicit blocked work.

The 221 remaining unresolved ids, the two import holds, the Q-018 and third-pass rejects, and the 123 branded items were not imported.
