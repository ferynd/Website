# Population batch rubric-refinement import (#63)

This import adds **49 completed profiles** to the curated catalog (545 published before, 594 after). It is the import half of the [rubric-refinement policy audit](rubric-refinement-policy-audit.md) over 31 unpublished proposals and 65 salt, drain, fat, or cooking-medium policy holds. Evidence is from the three pinned USDA bulk files: Foundation 2026-10-29, SR Legacy 2018-04, and FNDDS 2021-2023. The official public zips were downloaded to a directory outside the checkout, and all six SHA-256 hashes matched `scripts/nutrition/researchConfig.ts`. No FDC API call, no API key, no Drive fetch, no production write, and no write-flag flip. Matching kept the documented-attributes rubric James adopted in issue #215 on 2026-11-10, and accepted a missing title word only when USDA standard preparation methodology and the parsed nutrient values confirmed that word with zero contradiction. Identity guards stayed in place: no superclass or neighbor standing in for the named identity, no branded SKU standing in for a generic profile, no added salt for a no-added-salt target, and no wrong fat percentage. Borderline matches stay held in the audit. The 123 branded items were not reviewed. Both write flags stay false. There was no Firestore or rules change. The pinned files, the job store, and the staging runs stayed outside the checkout. This report holds no nutrient values beyond aggregate coverage counts.

Related: [rubric-refinement policy audit](rubric-refinement-policy-audit.md) · [held-233 audit](held-233-audit.md) · [FNDDS dry-run](fndds-2021-2023-dry-run.md) · [held-233 import](population-batch-held-import.md) · [research pipeline](research-pipeline.md) · [catalog integrity (V4)](catalog-integrity-verification.md)

## Scope

James asked whether the populating rubric was too strict on remaining food items, and whether routine USDA conventions could be accepted from nutrient evidence without a separate rubber stamp. This pass reviewed the 19 held-233 proposals, the 12 FNDDS proposals, and the 65 policy holds, then imported only the 49 clear matches.

| Pool | Reviewed | Imported | Keep held |
| --- | ---: | ---: | ---: |
| Held-233 unpublished proposals | 19 | 13 | 6 |
| FNDDS unpublished proposals | 12 | 1 | 11 |
| Salt / drain / fat policy holds | 65 | 35 | 30 |
| Total | 96 | 49 | 47 |

## Review rule

Each id was searched against the full pinned files. A record was accepted only when the named identity matched, energy, protein, carbohydrate, total fat, and sodium were present, and any missing title word was confirmed by USDA methodology and by the parsed values, with no contradiction. Routine confirmations used here: commercial dried-fruit moisture and sodium; plain whole or hulled seed moisture and sodium; whole-fat goat, sheep, and evaporated milk from parsed fat; cooked grains, frozen unprepared vegetables, cooked pasta, canned pumpkin, and cooked soybeans whose sodium is naturally occurring; USDA roasted poultry and meat mapped to without added fat, following the published meat-only roasted-chicken precedent; USDA pan-browned ground-beef crumbles whose SR28 method drains the cooked crumbles in a colander. Safety holds stayed in place, including ready-to-serve salted beef broth, light whipping cream at 30.9 g fat, pita enrichment, yellow peach versus generic peach, Foundation mushrooms with no raw state, and FNDDS mapped-input or superclass records. Reviewer of record: `grok-63-rubric-audit`.

## Imported profiles (49)

| Manifest id | Source | FDC ID | Description | Coverage |
| --- | --- | --- | --- | --- |
| barley-pearled-cooked-in-water-without-added-salt | SR 2018-04 | 170285 | Barley, pearled, cooked | 40/67 |
| brussels-sprouts-frozen-as-sold-no-added-salt | SR 2018-04 | 169972 | Brussels sprouts, frozen, unprepared | 41/67 |
| buckwheat-groats-cooked-in-water-without-added-salt | SR 2018-04 | 170686 | Buckwheat groats, roasted, cooked | 40/67 |
| bulgur-cooked-in-water-without-added-salt | SR 2018-04 | 170287 | Bulgur, cooked | 40/67 |
| cabbage-green-boiled-drained-without-added-salt | SR 2018-04 | 169976 | Cabbage, cooked, boiled, drained, without salt | 42/67 |
| cauliflower-frozen-as-sold-no-added-salt | SR 2018-04 | 170398 | Cauliflower, frozen, unprepared | 41/67 |
| chicken-drumstick-meat-and-skin-roasted-without-added-fat | SR 2018-04 | 173612 | Chicken, broilers or fryers, drumstick, meat and skin, cooked, roasted | 43/67 |
| chicken-thigh-meat-and-skin-roasted-without-added-fat | SR 2018-04 | 173625 | Chicken, broilers or fryers, thigh, meat and skin, cooked, roasted | 43/67 |
| chicken-wing-meat-and-skin-roasted-without-added-fat | SR 2018-04 | 173630 | Chicken, broilers or fryers, wing, meat and skin, cooked, roasted | 43/67 |
| couscous-plain-cooked-in-water-without-added-salt | SR 2018-04 | 169700 | Couscous, cooked | 40/67 |
| date-deglet-noor-dried-unsweetened | SR 2018-04 | 171726 | Dates, deglet noor | 41/67 |
| date-medjool-dried-unsweetened | SR 2018-04 | 168191 | Dates, medjool | 29/67 |
| duck-breast-meat-and-skin-roasted-without-added-fat | SR 2018-04 | 171510 | Duck, young duckling, domesticated, White Pekin, breast, meat and skin, boneless, cooked, roasted | 16/67 |
| duck-leg-meat-and-skin-roasted-without-added-fat | SR 2018-04 | 171112 | Duck, young duckling, domesticated, White Pekin, leg, meat and skin, bone in, cooked, roasted | 16/67 |
| evaporated-milk-whole-as-sold | SR 2018-04 | 171276 | Milk, canned, evaporated, with added vitamin D and without added vitamin A | 40/67 |
| fig-dried-unsweetened | FD 2026-10-29 | 746768 | Figs, dried, uncooked | 30/67 |
| flaxseed-whole-raw-unsalted | SR 2018-04 | 169414 | Seeds, flaxseed | 40/67 |
| goat-milk-whole-as-sold | SR 2018-04 | 171278 | Milk, goat, fluid, with added vitamin D | 40/67 |
| goose-meat-and-skin-roasted-without-added-fat | SR 2018-04 | 172412 | Goose, domesticated, meat and skin, cooked, roasted | 40/67 |
| green-bean-frozen-as-sold-no-added-salt | SR 2018-04 | 169962 | Beans, snap, green, frozen, all styles, unprepared (Includes foods for USDA's Food Distribution Program) | 40/67 |
| ground-beef-70-percent-lean-30-percent-fat-pan-browned-drained-raw-formulation-70-30 | SR 2018-04 | 169473 | Beef, ground, 70% lean meat / 30% fat, crumbles, cooked, pan-browned | 41/67 |
| ground-beef-75-percent-lean-25-percent-fat-pan-browned-drained-raw-formulation-75-25 | SR 2018-04 | 174040 | Beef, ground, 75% lean meat / 25% fat, crumbles, cooked, pan-browned | 41/67 |
| ground-beef-80-percent-lean-20-percent-fat-pan-browned-drained-raw-formulation-80-20 | SR 2018-04 | 171799 | Beef, ground, 80% lean meat / 20% fat, crumbles, cooked, pan-browned | 41/67 |
| ground-beef-85-percent-lean-15-percent-fat-pan-browned-drained-raw-formulation-85-15 | SR 2018-04 | 174034 | Beef, ground, 85% lean meat / 15% fat, crumbles, cooked, pan-browned | 41/67 |
| ground-beef-90-percent-lean-10-percent-fat-pan-browned-drained-raw-formulation-90-10 | SR 2018-04 | 171794 | Beef, ground, 90% lean meat / 10% fat, crumbles, cooked, pan-browned | 41/67 |
| ground-beef-93-percent-lean-7-percent-fat-pan-browned-drained-raw-formulation-93-7 | SR 2018-04 | 174755 | Beef, ground, 93% lean meat / 7% fat, crumbles, cooked, pan-browned | 41/67 |
| ground-beef-95-percent-lean-5-percent-fat-pan-browned-drained-raw-formulation-95-5 | SR 2018-04 | 174028 | Beef, ground, 95% lean meat / 5% fat, crumbles, cooked, pan-browned | 41/67 |
| ground-beef-97-percent-lean-3-percent-fat-pan-browned-drained-raw-formulation-97-3 | SR 2018-04 | 174756 | Beef, ground, 97% lean meat / 3% fat, crumbles, cooked, pan-browned | 41/67 |
| hemp-seed-hulled-raw-unsalted | SR 2018-04 | 170148 | Seeds, hemp seed, hulled | 32/67 |
| millet-cooked-in-water-without-added-salt | SR 2018-04 | 168871 | Millet, cooked | 40/67 |
| mung-bean-glass-noodles-cooked-drained-without-added-salt | FNDDS 2024-10-31 | 2708355 | Long rice noodles, made from mung beans, cooked | 37/67 |
| mushroom-shiitake-cooked-without-added-fat | SR 2018-04 | 168437 | Mushrooms, shiitake, cooked, without salt | 41/67 |
| naan-plain-as-sold | SR 2018-04 | 171845 | Bread, naan, plain, commercially prepared, refrigerated | 34/67 |
| pasta-whole-wheat-cooked-drained-without-added-salt | SR 2018-04 | 168910 | Pasta, whole-wheat, cooked (Includes foods for USDA's Food Distribution Program) | 44/67 |
| poppy-seed-raw-unsalted | SR 2018-04 | 171330 | Spices, poppy seed | 43/67 |
| pork-tenderloin-roasted-without-added-fat | SR 2018-04 | 167905 | Pork, fresh, loin, tenderloin, separable lean and fat, cooked, roasted | 43/67 |
| prune-dried-unsweetened | SR 2018-04 | 168162 | Plums, dried (prunes), uncooked | 41/67 |
| pumpkin-puree-canned-no-added-salt | SR 2018-04 | 168450 | Pumpkin, canned, without salt | 41/67 |
| quinoa-cooked-in-water-without-added-salt | SR 2018-04 | 168917 | Quinoa, cooked | 40/67 |
| rice-brown-long-grain-cooked-in-water-without-added-salt | SR 2018-04 | 169704 | Rice, brown, long-grain, cooked (Includes foods for USDA's Food Distribution Program) | 44/67 |
| rice-noodles-cooked-drained-without-added-salt | SR 2018-04 | 168914 | Rice noodles, cooked | 40/67 |
| rice-white-long-grain-enriched-cooked-in-water-without-added-salt | SR 2018-04 | 168878 | Rice, white, long-grain, regular, enriched, cooked | 40/67 |
| sage-dried | SR 2018-04 | 170935 | Spices, sage, ground | 38/67 |
| sheep-milk-whole-as-sold | SR 2018-04 | 170882 | Milk, sheep, fluid | 31/67 |
| soybean-mature-boiled-drained-without-added-salt | SR 2018-04 | 174271 | Soybeans, mature cooked, boiled, without salt | 41/67 |
| spinach-frozen-as-sold-no-added-salt | SR 2018-04 | 169287 | Spinach, frozen, chopped or leaf, unprepared (Includes foods for USDA's Food Distribution Program) | 42/67 |
| taro-cooked-without-added-fat | SR 2018-04 | 168486 | Taro, cooked, without salt | 41/67 |
| wild-rice-cooked-in-water-without-added-salt | SR 2018-04 | 168897 | Wild rice, cooked | 40/67 |
| zante-currant-dried-unsweetened | SR 2018-04 | 171724 | Currants, zante, dried | 41/67 |

Identity notes carried on the match-table entries: dried dates, figs, prunes, and Zante currants are confirmed by commercial dried-fruit moisture and sodium; whole flaxseed, hulled hemp seed, and poppy seed follow the plain raw-seed convention; goat, sheep, and evaporated whole milk are confirmed by parsed fat; cooked grains, frozen unprepared vegetables, cooked pasta, canned pumpkin, and cooked soybeans are confirmed by naturally occurring sodium; roasted poultry and pork tenderloin follow the published roasted-without-added-fat precedent; pan-browned ground-beef crumbles follow the SR28 drain-in-a-colander method; cooked mung-bean noodles are the named FNDDS cooked record with sodium 5 mg and no salt in the recipe. Foundation dried figs are preferred over the SR sibling. SR prunes are used because Foundation 2758978 lacks energy after parse.

All 49 passed the preflight: record present, description verbatim, five core fields present, and no row over the registry per-100 g hard maxima. Duck breast and duck leg are core-complete; their pinned SR records carry fewer micronutrient rows than the other imports.

## Pipeline record

- **checksums:** Foundation archive `dd414cc9…c579`, extracted `990e7731…58a1`; SR Legacy archive `0fe8ae48…38ef`, extracted `70d4235a…0129`; FNDDS archive `dfb06ae7…f3eb`, extracted `surveyDownload.json` `2e7eb9fd…b808`. All six matched the repo pins.
- **run:** service layer on a fresh store outside the checkout, batch `rb-a7866000f346dcfa319e06fe`, pass `rp-2fae47e1d5fde0cc2beeaed2`, release `2018-04+2024-10-31+2026-10-29` (each job stamped with its own match-entry release). Indexes: Foundation 414 of 424 records (the 10 known blocked records reported, not fatal), SR Legacy 7,793 of 7,793, FNDDS 5,432 of 5,432. The 49 reviewed ids were enqueued specifically, not by `plan`. All 49 reached `needs_review`, validated with 0 errors and 0 warnings, and were hash-approved by reviewer `grok-63-rubric-audit`.
- **portions:** FNDDS `portionDescription` is parsed into household units. The imported mung-bean noodles use `cup` and `portion`. `toGrams(1, 'cup', '', conversions, 'cooked')` and `toGrams(1, 'portion', '', conversions, 'cooked')` both resolve to 190 g. Numeric USDA portion codes are not published. Foundation and SR Legacy portion parsing is unchanged.
- **staging:** two staging runs byte-identical (98 files, tree SHA-256 `77b5d25608669ee9415c05cc5891c84e78dc10bcb5f81be1d64e57c13c593710`). A full pipeline rerun created no duplicates (49 jobs, 49 unique job keys before and after), and a post-rerun staging was byte-identical.
- **V4:** combined catalog 594 profiles, 0 defects; `verifyAppendOnly(published, combined)` against the main catalog of 545: **0 defects, preserved = 545, added = exactly the 49 imported ids**; combine rerun identical. The written shipped directory reread with 0 defects.
- **coverage:** 3,283 cells, 1,907 resolved, 1,376 unknown, 0 unexamined; measured 385, calculated 243, source_reported 1,079, assumed_zero 200. Derived `fiberWeightedLegacy` is excluded. No core field missing in any imported profile.
- **count pins:** 545 to 594 in `scripts/nutrition/catalogIntegrity.test.ts` and `public/tools/CalorieTracker/nutrition/ingredientCatalog.test.js`.
- **match table:** 545 to 594. The previous 545 entries are an unchanged prefix.

## Still held (47)

These ids have no reviewed match entry. Per-item evidence is in the [rubric-refinement policy audit](rubric-refinement-policy-audit.md). They stay unpublished and are explicit blocked work.

The remaining held-233 groups outside these 96 ids were not reopened. The 221 unresolved ids are now 220 after the mung-noodle import. The 123 branded items were not reviewed.
