# Rubric refinement and policy audit (#63)

This pass reviews whether the populating rubric was too strict on remaining food items, and whether routine USDA conventions can be accepted from nutrient evidence without a separate rubber stamp. James asked for that review on 2026-12-24. The catalog on `main` is 545 profiles after PR #270.

Two pools were audited against the three pinned USDA bulk files: Foundation 2026-10-29, SR Legacy 2018-04, and FNDDS 2021-2023.

1. The **31 unpublished proposals**: 19 from the [held-233 audit](held-233-audit.md) and 12 from the [FNDDS dry-run](fndds-2021-2023-dry-run.md). There is no `fndds-unresolved-audit.md`; the PR #269 dry-run report is the FNDDS proposal record.
2. The **65 salt, drain, fat, or cooking-medium policy holds** listed under "Needs an explicit salt, drain, or fat policy decision (65)" in the held-233 audit.

The official public zips were downloaded outside the checkout. All six SHA-256 hashes matched `scripts/nutrition/researchConfig.ts`:

| File | SHA-256 |
| --- | --- |
| Foundation archive | `dd414cc9f1a132626bad354ef6655972c78b44aff14f16114dc899708663c579` |
| Foundation extracted JSON | `990e7731dcec30cecbbb212896a0fe4333f38c65ce7f525e2b679f0dc27658a1` |
| SR Legacy archive | `0fe8ae486a2c8eb42cb96413f058deb51863a46c8fb8eeb4b1fb45006dd338ef` |
| SR Legacy extracted JSON | `70d4235ae3a2bdf48a7b9eaa1286a83fa67b6f3270436c9ce8b008213f500129` |
| FNDDS archive | `dfb06ae7ddc397ccd570b91c14b75438ab2ba39f64f22d321f61d4a52a77f3eb` |
| FNDDS extracted `surveyDownload.json` | `2e7eb9fda92adf1d4d784dba5eaa3a7fd4418cd86ccff383c7c9294d79e9b808` |

No FDC API, no API key, no Drive fetch, no production write, and no write-flag flip. The 123 branded items were not reviewed. Both write flags stay false. Nutrient values below are per 100 g from the pinned files. Clear matches are imported in the [rubric-refinement import report](population-batch-rubric-refinement-import.md). Reviewer of record: `grok-63-rubric-audit`.

Related: [held-233 audit](held-233-audit.md) · [FNDDS dry-run](fndds-2021-2023-dry-run.md) · [held-233 import](population-batch-held-import.md) · [research pipeline](research-pipeline.md)

## Why the previous rubric was too strict

The held-233 pass kept identity guards and imported 38 clear matches. It still treated a missing title word as undocumented even when USDA standard preparation and the parsed nutrient profile confirmed that word with no contradiction. That title-literal reading held routine USDA records such as cooked pearled barley at sodium 3 mg, frozen unprepared Brussels sprouts at sodium 10 mg, roasted chicken drumstick meat and skin, and pan-browned ground-beef crumbles whose SR28 method drains the cooked crumbles in a colander.

This refinement keeps the documented-attributes rubric James adopted in issue #215 on 2026-11-10, and adds an evidence rule: a missing title word may be accepted when **USDA standard preparation methodology and the parsed nutrient values confirm that word with zero contradiction**.

## Refined acceptance rule

Accept a pinned record only when all of the following hold:

- The named identity, form, and formulation match the catalog target, or USDA naming taxonomy distinguishes the neighbors (red cabbage named separately from unqualified cabbage; with-salt siblings named separately from the unsalted cooked record).
- Energy, protein, carbohydrate, total fat, and sodium are present after parse.
- Any missing title word is confirmed by USDA methodology and by the parsed values, with no contradiction.

Routine confirmations used in this pass:

| Missing title word | Confirming evidence |
| --- | --- |
| Dried / unsweetened on plain dried fruit | Moisture in the commercial dried range (about 18–31 g water), naturally occurring sugars, no sweetened sibling, sodium in the natural range. |
| Raw / unsalted on plain whole or hulled seeds | Seed moisture, naturally occurring sodium, no roasted or salted sibling used as the match. |
| Whole fat on fluid goat or sheep milk | Parsed fat matches whole goat milk (~4 g) or whole sheep milk (~7 g). |
| Whole on evaporated milk | Parsed fat 7.56 g; FNDDS evaporated whole milk maps to the same SR record. |
| No added salt on cooked grains, pasta, frozen unprepared vegetables, canned pumpkin, or cooked soybeans | Parsed sodium is naturally occurring and far below the with-salt sibling when one exists. |
| Without added fat on USDA roasted poultry or meat | USDA roasted records are the standard roasted form; published meat-only roasted chicken already maps `cooked, roasted` to catalog `roasted-without-added-fat`. Carbohydrate is 0. |
| Drained on USDA pan-browned ground-beef crumbles | SR28: crumbles cooked in a skillet and drained in a colander; no fat added. Raw-versus-cooked fat and moisture agree with drained crumbles. |
| Green on cooked cabbage | USDA names red, savoy, napa, and Chinese cabbage separately. Unqualified cooked cabbage is the common/green cabbage. Sodium 8 mg versus the with-salt sibling at 255 mg. |

## Safety guards that stay strict

- Never accept added salt or seasoning for a no-added-salt target. Ready-to-serve beef broth stays held (SR 171538 sodium 372 mg).
- Never accept a wrong fat percentage. Light whipping cream at 30.9 g fat stays held for the 30% catalog target.
- Never accept a superclass or neighbor standing in for the named identity. Dragon fruit mapped from Fruit, NFS stays held. Prosciutto mapped from country ham stays held.
- Never accept a branded SKU for a generic profile.
- Never accept a genuinely ambiguous enrichment or cultivar split where the catalog does not choose and the records can diverge. White pita enrichment stays held. Generic peach stays held because the only pinned raw records are yellow. Sweet-corn color splits stay held. Cooked sweet potato stays held because the published raw identity is Foundation orange flesh and the SR cooked records do not say orange.
- Never accept a record missing core nutrients. Foundation dried prunes 2758978 lacks energy after parse; the SR prune record is used instead.
- Never accept a narrower cooking method as a generic cooked target. Boiled zucchini, boiled red pepper, and baked or boiled butternut stay held.
- Never accept an undrained brined product. Canned capers stay held (sodium 2350 mg; drained solids not documented).

## Outcome

| Pool | Reviewed | Accept | Keep held |
| --- | ---: | ---: | ---: |
| Held-233 unpublished proposals | 19 | 13 | 6 |
| FNDDS unpublished proposals | 12 | 1 | 11 |
| Salt / drain / fat policy holds | 65 | 35 | 30 |
| Total | 96 | 49 | 47 |

## Held-233 unpublished proposals (19)

| Manifest id | Decision | Source | FDC ID | Description | Key values | Rationale |
| --- | --- | --- | ---: | --- | --- | --- |
| date-deglet-noor-dried-unsweetened | Accept | SR 2018-04 | 171726 | Dates, deglet noor | water 20.5 g; sodium 2 mg; sugars 63.4 g; fat 0.39 g | Commercial Deglet Noor dates are the dried fruit. Moisture, sugars, and sodium confirm dried and unsweetened. No sweetened sibling. |
| date-medjool-dried-unsweetened | Accept | SR 2018-04 | 168191 | Dates, medjool | water 21.3 g; sodium 1 mg; sugars 66.5 g; fat 0.15 g | Same dried-date evidence as Deglet Noor. |
| evaporated-milk-whole-as-sold | Accept | SR 2018-04 | 171276 | Milk, canned, evaporated, with added vitamin D and without added vitamin A | fat 7.56 g; sodium 106 mg; water 74.0 g | Fat 7.56 g is whole evaporated milk. FNDDS 2705399 names evaporated whole milk and maps to this SR record. Nonfat evaporated milk is already published from SR 170878. SR 172194 has the same macros but is missing sugars. |
| fig-dried-unsweetened | Accept | Foundation 2026-10-29 | 746768 | Figs, dried, uncooked | water 30.0 g; sodium 10 mg; sugars 47.9 g; fat 0.92 g | Title documents dried. Inputs include dried Mission figs. Moisture and sodium confirm unsweetened dried figs. SR 174665 is the same identity. |
| flaxseed-whole-raw-unsalted | Accept | SR 2018-04 | 169414 | Seeds, flaxseed | water 6.96 g; sodium 30 mg; fat 42.2 g | Whole-seed portions are present. Moisture and sodium confirm raw unsalted seed. Ground flaxseed is already a different published identity. |
| goat-milk-whole-as-sold | Accept | SR 2018-04 | 171278 | Milk, goat, fluid, with added vitamin D | fat 4.14 g; sodium 50 mg; water 87.0 g | Parsed fat 4.14 g is whole goat milk. Published fluid milks already default to the fortified as-sold record. |
| goji-berry-dried-unsweetened | Keep held | SR 2018-04 | 173032 | Goji berries, dried | water 7.5 g; sodium 298 mg; sugars 45.6 g | Dried is documented, but sodium 298 mg is not clearly naturally occurring unsweetened dried fruit. Unsweetened stays unconfirmed. |
| hemp-seed-hulled-raw-unsalted | Accept | SR 2018-04 | 170148 | Seeds, hemp seed, hulled | water 4.96 g; sodium 5 mg; fat 48.8 g | Title documents hulled. Moisture and sodium confirm raw unsalted seed. |
| mushroom-king-oyster-raw | Keep held | Foundation 2026-10-29 | 2003599 | Mushroom, king oyster | water 88.1 g; sodium 0.771 mg | Identity matches, but the description and inputs do not document raw. Recovery held Foundation portobello for the same raw-state gap. |
| mushroom-lion-s-mane-raw | Keep held | Foundation 2026-10-29 | 1999626 | Mushroom, lion's mane | water 88.6 g; sodium 0.336 mg | Same raw-state gap as king oyster. |
| naan-plain-as-sold | Accept | SR 2018-04 | 171845 | Bread, naan, plain, commercially prepared, refrigerated | sodium 465 mg; fat 5.65 g; water 32.6 g | Named plain commercial naan as sold. FNDDS 2707613 maps to whole-wheat naan and is unused. |
| peach-raw | Keep held | Foundation 2026-10-29 | 325430 | Peaches, yellow, raw | sodium 13 mg; water 88.3 g | Catalog peach does not choose yellow over white. The pinned raw records are yellow. Cultivar split stays held. |
| pita-bread-white-as-sold | Keep held | SR 2018-04 | 174915 / 172816 | Bread, pita, white, enriched / unenriched | both sodium 536 mg; fat 1.2 g | Enrichment split. Macros match, but unenriched is missing sugars. Catalog does not choose enrichment. |
| poppy-seed-raw-unsalted | Accept | SR 2018-04 | 171330 | Spices, poppy seed | water 5.95 g; sodium 26 mg; fat 41.6 g | Whole spice-seed precedent. Moisture and sodium confirm raw unsalted seed. |
| prune-dried-unsweetened | Accept | SR 2018-04 | 168162 | Plums, dried (prunes), uncooked | water 30.9 g; sodium 2 mg; sugars 38.1 g | Title documents dried prunes. Moisture and sodium confirm unsweetened. Foundation 2758978 lacks energy after parse. |
| sage-dried | Accept | SR 2018-04 | 170935 | Spices, sage, ground | water 7.96 g; sodium 11 mg | Ground sage is the dried spice form. Moisture 7.96 g confirms dried. No fresh sage record is in the pinned files. |
| sheep-milk-whole-as-sold | Accept | SR 2018-04 | 170882 | Milk, sheep, fluid | fat 7.0 g; sodium 44 mg; water 80.7 g | Parsed fat 7.0 g is whole sheep milk. |
| watermelon-seed-hulled-raw-unsalted | Keep held | SR 2018-04 | 169407 | Seeds, watermelon seed kernels, dried | water 5.05 g; sodium 99 mg | Title documents dried kernels. Catalog target is raw. Dried versus raw stays held. |
| zante-currant-dried-unsweetened | Accept | SR 2018-04 | 171724 | Currants, zante, dried | water 17.6 g; sodium 43 mg; sugars 62.3 g | Title documents dried Zante currants. Moisture and sodium confirm unsweetened dried fruit. |

## FNDDS unpublished proposals (12)

| Manifest id | Decision | FDC ID | Description | Key values / inputs | Rationale |
| --- | --- | ---: | --- | --- | --- |
| apple-cider-nonalcoholic-ready-to-drink | Keep held | 2709319 | Apple cider | sodium 4 mg; input apple juice, canned or bottled, unsweetened | Catalog keeps cider distinct from apple juice. Profile is mapped from apple juice. |
| salsa-red-as-sold | Keep held | 2709738 | Salsa, red | sodium 656 mg; input Sauce, salsa, ready-to-serve | Same SR salsa profile A1 held. Generic red-salsa formulation is still not independently documented. |
| chocolate-chips-semisweet-as-sold | Keep held | 2710333 | Chocolate chips | fat 30.0 g; input Candies, semisweet chocolate | Named chips, but the profile is the confection record A1 held. Chip formulation is not independently documented. |
| beetroot-juice-ready-to-drink | Keep held | 2709682 | Beet juice | sodium 19 mg; recipe canned beets + water | Recipe from canned beets, not a juice-product record. |
| cola-diet-ready-to-drink | Keep held | 2710542 | Soft drink, cola, diet | input low-calorie cola or pepper-type | Input is still the cola-or-pepper category wave 1 held. |
| sourdough-bread-wheat-as-sold | Keep held | 2707646 | Bread, sour dough | sodium 602 mg; input french or vienna bread that includes sourdough | Wheat is not documented. Neighbor input cannot stand in. |
| milk-lactose-free-2-percent-as-sold | Keep held | 2705391 | Milk, lactose free, reduced fat (2%) | fat 1.9 g; input regular 2% milk | Named lactose-free milk, but the profile is mapped from regular 2% milk. |
| milk-lactose-free-nonfat-as-sold | Keep held | 2705390 | Milk, lactose free, fat free (skim) | fat 0.08 g; input regular nonfat milk | Same mapped-input gap. |
| milk-lactose-free-whole-as-sold | Keep held | 2705392 | Milk, lactose free, whole | fat 3.2 g; input regular whole milk | Same mapped-input gap. |
| dragon-fruit-raw | Keep held | 2709234 | Dragon fruit | input Fruit, NFS | Superclass cannot stand in for the named identity. |
| prosciutto-as-sold | Keep held | 2705879 | Ham, prosciutto | sodium 2700 mg; input country-style ham | Neighbor cannot stand in for the named identity. |
| mung-bean-glass-noodles-cooked-drained-without-added-salt | Accept | 2708355 | Long rice noodles, made from mung beans, cooked | sodium 5 mg; water 79.1 g; recipe water + dehydrated mung noodles; no salt in the recipe | Named cooked mung noodles. Sodium 5 mg confirms no added salt. Cooked cup portion is the drained cooked noodle form. Dehydrated SR 174258 is a different state. |

## Salt, drain, fat, or cooking-medium policy holds (65)

| Manifest id | Decision | Source | FDC ID | Description | Key values | Rationale |
| --- | --- | --- | ---: | --- | --- | --- |
| barley-pearled-cooked-in-water-without-added-salt | Accept | SR 2018-04 | 170285 | Barley, pearled, cooked | sodium 3 mg; fat 0.44 g; water 68.8 g | USDA cooked pearled barley. Sodium 3 mg is naturally occurring. |
| beef-broth-no-added-salt-ready-to-use | Keep held | SR 2018-04 | 171538 | Soup, beef broth or bouillon canned, ready-to-serve | sodium 372 mg | Ready-to-serve broth is salted. Reduced-sodium 172889 is 225 mg and is a different product. Home-prepared stock 172883 is 198 mg. |
| beef-liver-cooked-without-added-fat | Keep held | SR 2018-04 | 168626 / 168627 | liver, cooked, braised / pan-fried | braised fat 5.26 g; pan-fried fat 4.68 g | Cooked records split braised versus pan-fried. Generic cooked without added fat is not documented. |
| bell-pepper-red-cooked-without-added-fat | Keep held | SR 2018-04 | 170110 | Peppers, sweet, red, cooked, boiled, drained, without salt | sodium 2 mg; fat 0.2 g | Boiled is narrower than generic cooked. USDA titles sweet red, not bell. |
| broccoli-frozen-as-sold-no-added-salt | Keep held | SR 2018-04 | 169968 / 169970 | frozen chopped / spears, unprepared | sodium 24 mg / 17 mg | Sodium confirms no added salt, but the records split chopped versus spears. Catalog does not choose the cut. |
| brussels-sprouts-frozen-as-sold-no-added-salt | Accept | SR 2018-04 | 169972 | Brussels sprouts, frozen, unprepared | sodium 10 mg; fat 0.41 g | Frozen unprepared. Sodium 10 mg versus cooked with salt 259 mg. |
| buckwheat-groats-cooked-in-water-without-added-salt | Accept | SR 2018-04 | 170686 | Buckwheat groats, roasted, cooked | sodium 4 mg; fat 0.62 g | USDA cooked buckwheat groats are the roasted/kasha form. Sodium 4 mg confirms no added salt. No unroasted cooked record exists. |
| bulgur-cooked-in-water-without-added-salt | Accept | SR 2018-04 | 170287 | Bulgur, cooked | sodium 5 mg; fat 0.24 g | Sodium 5 mg confirms no added salt. |
| butternut-squash-cooked-without-added-fat | Keep held | SR 2018-04 | 169296 / 168474 | baked without salt / frozen boiled without salt | baked fat 0.09 g; boiled fat 0.07 g | Baked and boiled are distinct methods. Generic cooked is not documented. |
| cabbage-green-boiled-drained-without-added-salt | Accept | SR 2018-04 | 169976 | Cabbage, cooked, boiled, drained, without salt | sodium 8 mg; fat 0.06 g | Boiled, drained, without salt is explicit. USDA names red, savoy, napa, and Chinese cabbage separately. Sodium 8 mg versus with-salt sibling 168514 at 255 mg. Published raw green cabbage already cites 169976 as the cooked counterpart. |
| caper-brined-drained | Keep held | SR 2018-04 | 172238 | Capers, canned | sodium 2350 mg | Drained solids are not documented. A drained tablespoon portion does not make the record drained solids. |
| cauliflower-frozen-as-sold-no-added-salt | Accept | SR 2018-04 | 170398 | Cauliflower, frozen, unprepared | sodium 24 mg | Sodium 24 mg versus cooked with salt 254 mg. |
| chicken-drumstick-meat-and-skin-roasted-without-added-fat | Accept | SR 2018-04 | 173612 | Chicken, broilers or fryers, drumstick, meat and skin, cooked, roasted | sodium 123 mg; fat 10.2 g; carb 0 | USDA roasted meat-and-skin drumstick. Published meat-only roasted chicken already maps roasted to without added fat. |
| chicken-thigh-meat-and-skin-roasted-without-added-fat | Accept | SR 2018-04 | 173625 | Chicken, broilers or fryers, thigh, meat and skin, cooked, roasted | sodium 102 mg; fat 14.7 g; carb 0 | Same roasted poultry convention. |
| chicken-wing-meat-and-skin-roasted-without-added-fat | Accept | SR 2018-04 | 173630 | Chicken, broilers or fryers, wing, meat and skin, cooked, roasted | sodium 98 mg; fat 16.9 g; carb 0 | Same roasted poultry convention. |
| couscous-plain-cooked-in-water-without-added-salt | Accept | SR 2018-04 | 169700 | Couscous, cooked | sodium 5 mg; fat 0.16 g | Sodium 5 mg confirms no added salt. |
| duck-breast-meat-and-skin-roasted-without-added-fat | Accept | SR 2018-04 | 171510 | Duck, young duckling, domesticated, White Pekin, breast, meat and skin, boneless, cooked, roasted | sodium 84 mg; fat 10.8 g; carb 0 | USDA roasted duck breast meat and skin. |
| duck-leg-meat-and-skin-roasted-without-added-fat | Accept | SR 2018-04 | 171112 | Duck, young duckling, domesticated, White Pekin, leg, meat and skin, bone in, cooked, roasted | sodium 110 mg; fat 11.4 g; carb 0 | USDA roasted duck leg meat and skin. |
| edamame-shelled-boiled-drained-without-added-salt | Keep held | SR 2018-04 | 168411 | Edamame, frozen, prepared | sodium 6 mg | Sodium is low, but shelled is not documented. FNDDS cooked edamame has sodium 127 mg. |
| goose-meat-and-skin-roasted-without-added-fat | Accept | SR 2018-04 | 172412 | Goose, domesticated, meat and skin, cooked, roasted | sodium 70 mg; fat 21.9 g; carb 0 | USDA roasted goose meat and skin. |
| green-bean-frozen-as-sold-no-added-salt | Accept | SR 2018-04 | 169962 | Beans, snap, green, frozen, all styles, unprepared | sodium 3 mg | All styles. Sodium 3 mg versus cooked with salt 245 mg. |
| green-pea-frozen-as-sold-no-added-salt | Keep held | SR 2018-04 | 170016 | Peas, green, frozen, unprepared | sodium 108 mg | Sodium 108 mg is not clearly naturally occurring. Cooked without salt is 72 mg; cooked with salt is 323 mg. |
| ground-beef-70-percent-lean-30-percent-fat-pan-browned-drained-raw-formulation-70-30 | Accept | SR 2018-04 | 169473 | Beef, ground, 70% lean meat / 30% fat, crumbles, cooked, pan-browned | fat 17.9 g vs raw 30 g; sodium 96 mg; water 55.8 g | SR28 drains pan-browned crumbles in a colander and adds no fat. |
| ground-beef-75-percent-lean-25-percent-fat-pan-browned-drained-raw-formulation-75-25 | Accept | SR 2018-04 | 174040 | Beef, ground, 75% lean meat / 25% fat, crumbles, cooked, pan-browned | fat 18.2 g vs raw 25 g; sodium 93 mg | Same SR28 drained-crumbles method. |
| ground-beef-80-percent-lean-20-percent-fat-pan-browned-drained-raw-formulation-80-20 | Accept | SR 2018-04 | 171799 | Beef, ground, 80% lean meat / 20% fat, crumbles, cooked, pan-browned | fat 17.4 g vs raw 20 g; sodium 91 mg | Same SR28 drained-crumbles method. |
| ground-beef-85-percent-lean-15-percent-fat-pan-browned-drained-raw-formulation-85-15 | Accept | SR 2018-04 | 174034 | Beef, ground, 85% lean meat / 15% fat, crumbles, cooked, pan-browned | fat 15.3 g vs raw 15 g; sodium 89 mg | Same SR28 method. Leaner crumbles can hold a similar fat percent after water loss. |
| ground-beef-90-percent-lean-10-percent-fat-pan-browned-drained-raw-formulation-90-10 | Accept | SR 2018-04 | 171794 | Beef, ground, 90% lean meat / 10% fat, crumbles, cooked, pan-browned | fat 12.0 g vs raw 10 g; sodium 87 mg | Same SR28 method. Fat percent rises as water is lost. |
| ground-beef-93-percent-lean-7-percent-fat-pan-browned-drained-raw-formulation-93-7 | Accept | SR 2018-04 | 174755 | Beef, ground, 93% lean meat / 7% fat, crumbles, cooked, pan-browned | fat 9.51 g vs raw 7 g; sodium 86 mg | Same SR28 method. |
| ground-beef-95-percent-lean-5-percent-fat-pan-browned-drained-raw-formulation-95-5 | Accept | SR 2018-04 | 174028 | Beef, ground, 95% lean meat / 5% fat, crumbles, cooked, pan-browned | fat 7.58 g vs raw 5 g; sodium 85 mg | Same SR28 method. |
| ground-beef-97-percent-lean-3-percent-fat-pan-browned-drained-raw-formulation-97-3 | Accept | SR 2018-04 | 174756 | Beef, ground, 97% lean meat / 3% fat, crumbles, cooked, pan-browned | fat 5.46 g vs raw 3 g; sodium 84 mg | Same SR28 method. |
| ground-bison-cooked-without-added-fat | Keep held | SR 2018-04 | 174422 | Game meat, bison, ground, cooked, pan-broiled | fat 15.1 g; sodium 73 mg | Pan-broiled is a named method. Catalog target is generic cooked without added fat. Grass-fed cooked 173847 is a different product. |
| ground-chicken-pan-browned-drained | Keep held | SR 2018-04 | 171117 | Chicken, ground, crumbles, cooked, pan-browned | fat 10.9 g; sodium 75 mg | Pan-browned crumbles exist, but lean/fat formulation is unspecified and drain is not documented for chicken. |
| ground-lamb-cooked-without-added-fat | Keep held | SR 2018-04 | 172544 | Lamb, ground, cooked, broiled | fat 19.6 g; sodium 81 mg | Broiled is narrower than generic cooked without added fat. |
| ground-pork-pan-fried-drained | Keep held | SR 2018-04 | 167903 | Pork, fresh, ground, cooked | fat 20.8 g; sodium 73 mg | Cooked ground pork does not document pan-fried and drained, and lean percentage is unspecified. |
| ground-pork-raw | Keep held | SR 2018-04 | 167902 | Pork, fresh, ground, raw | fat 21.2 g | Catalog does not choose a lean/fat formulation. |
| ground-turkey-85-percent-lean-15-percent-fat-pan-browned-drained-raw-formulation-85-15 | Keep held | SR 2018-04 | 174494 | Turkey, ground, 85% lean, 15% fat, pan-broiled crumbles | fat 17.4 g; sodium 85 mg | An 85/15 cooked record exists, but it is pan-broiled, not pan-browned-drained. Method mismatch stays held. |
| millet-cooked-in-water-without-added-salt | Accept | SR 2018-04 | 168871 | Millet, cooked | sodium 2 mg; fat 1.0 g | Sodium 2 mg confirms no added salt. |
| mushroom-shiitake-cooked-without-added-fat | Accept | SR 2018-04 | 168437 | Mushrooms, shiitake, cooked, without salt | sodium 4 mg; fat 0.22 g vs raw 0.49 g | Generic cooked without salt. Fat is below the raw record, so added fat is contradicted. With-salt sibling is 240 mg sodium. |
| pasta-whole-wheat-cooked-drained-without-added-salt | Accept | SR 2018-04 | 168910 | Pasta, whole-wheat, cooked | sodium 4 mg; fat 1.71 g; water 61.8 g | Cooked pasta is the drained form. Sodium 4 mg versus salted cooked pasta 131 mg. |
| peanut-butter-salted-and-sweetened-as-sold | Keep held | SR 2018-04 | 174266 | Peanut butter, smooth style, with salt | sodium 426 mg; sugars 10.5 g | Salt is documented. Sweetened is not documented as a combined formulation. Without-salt records still have sugars around 8–10 g. |
| pork-sausage-fresh-pan-fried-drained | Keep held | SR 2018-04 | 174578 | Pork sausage, link/patty, cooked, pan-fried | sodium 814 mg; fat 27.2 g | Pan-fried is documented. Drained is not. |
| pork-tenderloin-roasted-without-added-fat | Accept | SR 2018-04 | 167905 | Pork, fresh, loin, tenderloin, separable lean and fat, cooked, roasted | sodium 57 mg; fat 3.96 g; carb 0 | Matches the published raw identity (lean and fat). FNDDS 2705877 is unused because its recipe includes salt (sodium 339 mg). |
| pumpkin-puree-canned-no-added-salt | Accept | SR 2018-04 | 168450 | Pumpkin, canned, without salt | sodium 5 mg; fat 0.28 g; cup 245 g | USDA canned pumpkin is the canned puree commodity. Sodium 5 mg versus with-salt sibling 241 mg. |
| quinoa-cooked-in-water-without-added-salt | Accept | SR 2018-04 | 168917 | Quinoa, cooked | sodium 7 mg; fat 1.92 g | Sodium 7 mg confirms no added salt. FNDDS cooked quinoa records include salt and are unused. |
| rice-brown-long-grain-cooked-in-water-without-added-salt | Accept | SR 2018-04 | 169704 | Rice, brown, long-grain, cooked | sodium 4 mg; fat 0.97 g | Sodium 4 mg confirms no added salt. |
| rice-noodles-cooked-drained-without-added-salt | Accept | SR 2018-04 | 168914 | Rice noodles, cooked | sodium 19 mg; water 73.8 g vs dry sodium 182 mg, water 11.9 g | Cooked noodles are the drained cooked form. Sodium 19 mg is not a salted preparation. |
| rice-white-long-grain-enriched-cooked-in-water-without-added-salt | Accept | SR 2018-04 | 168878 | Rice, white, long-grain, regular, enriched, cooked | sodium 1 mg; fat 0.28 g | Sodium 1 mg versus with-salt sibling 169753 at 382 mg. |
| salmon-sockeye-wild-cooked-dry-heat-without-added-fat | Keep held | SR 2018-04 | 173692 | Fish, salmon, sockeye, cooked, dry heat | sodium 92 mg; fat 5.57 g | Cooked dry heat is explicit, but wild-caught is not. Published raw sockeye used Foundation wild-caught 2684440. |
| soybean-mature-boiled-drained-without-added-salt | Accept | SR 2018-04 | 174271 | Soybeans, mature cooked, boiled, without salt | sodium 1 mg; fat 8.97 g | The prior hold cited only the with-salt record 174299 (sodium 237 mg). The without-salt cooked record exists. Recovery lentil precedent maps USDA `cooked, boiled, without salt` to the drained unsalted catalog state. |
| spaghetti-squash-cooked-without-added-fat | Keep held | SR 2018-04 | 169299 | Squash, winter, spaghetti, cooked, boiled, drained, or baked, without salt | sodium 18 mg; fat 0.26 g | Fat confirms no added fat, but boiled or baked is narrower than generic cooked. FNDDS 2710001 includes salt and oil and is unused. |
| spinach-frozen-as-sold-no-added-salt | Accept | SR 2018-04 | 169287 | Spinach, frozen, chopped or leaf, unprepared | sodium 74 mg | Frozen unprepared sodium 74 mg matches raw spinach 79 mg and is far below cooked with salt 322 mg. |
| sunflower-seed-butter-unsweetened-as-sold | Keep held | SR 2018-04 | 170155 | Seeds, sunflower seed butter, without salt | sugars 10.5 g; sodium 3 mg | Salt variants both have sugars 10.5 g. Unsweetened is not documented. |
| sweet-corn-kernels-boiled-drained-without-added-salt | Keep held | SR 2018-04 | 168399 | Corn, sweet, yellow, frozen, kernels cut off cob, boiled, drained, without salt | sodium 1 mg | Yellow versus white is unchosen. White boiled without salt 168539 has sugars 7.73 g versus yellow 3.07 g. |
| sweet-corn-kernels-canned-drained | Keep held | SR 2018-04 | 169214 | Corn, sweet, yellow, canned, whole kernel, drained solids | sodium 205 mg | Yellow versus white canned drained records both exist. Catalog does not choose color. |
| sweet-corn-kernels-frozen-as-sold-no-added-salt | Keep held | SR 2018-04 | 168398 | Corn, sweet, yellow, frozen, kernels cut off cob, unprepared | sodium 3 mg | Sodium confirms no added salt, but yellow versus white frozen kernels remain unchosen. White frozen unprepared 168544 has sugars 9.09 g versus yellow 2.5 g. |
| sweet-potato-orange-flesh-baked-without-added-fat | Keep held | SR 2018-04 | 168483 | Sweet potato, cooked, baked in skin, flesh, without salt | sodium 36 mg; fat 0.15 g | Published raw identity is Foundation orange flesh without skin. SR baked does not say orange. |
| sweet-potato-orange-flesh-boiled-drained-without-added-salt | Keep held | SR 2018-04 | 168484 | Sweet potato, cooked, boiled, without skin | sodium 27 mg; fat 0.14 g | Same orange-flesh gap. Drained is also not in the title. |
| taro-cooked-without-added-fat | Accept | SR 2018-04 | 168486 | Taro, cooked, without salt | sodium 15 mg; fat 0.11 g | Generic cooked without salt. Fat 0.11 g confirms no added fat. |
| tomato-crushed-canned-no-added-salt | Keep held | SR 2018-04 | 170501 | Tomatoes, crushed, canned | sodium 186 mg | No-salt crushed record is absent. Sodium 186 mg does not document the no-salt target. |
| tomato-crushed-canned-with-salt | Keep held | SR 2018-04 | 170501 | Tomatoes, crushed, canned | sodium 186 mg | Added salt is not documented in the title. Sodium 186 mg is not enough by itself to choose the with-salt catalog target. |
| tomato-diced-canned-no-added-salt | Keep held | — | — | no canned diced tomato record in the three pinned files | — | No canned diced tomato record. Packed-in-juice canned tomatoes are a different form. |
| tomato-diced-canned-with-salt | Keep held | — | — | no canned diced tomato record in the three pinned files | — | Same missing diced record. |
| whipping-cream-30-percent-fat-as-sold | Keep held | SR 2018-04 | 170858 | Cream, fluid, light whipping | fat 30.9 g; sodium 34 mg | Catalog target is 30% fat. Light whipping cream is 30.9 g. Heavy whipping is 36.1 g. Wrong fat percentage stays held. |
| wild-rice-cooked-in-water-without-added-salt | Accept | SR 2018-04 | 168897 | Wild rice, cooked | sodium 3 mg; fat 0.34 g | Sodium 3 mg confirms no added salt. |
| zucchini-cooked-without-added-fat | Keep held | SR 2018-04 | 169292 | Squash, summer, zucchini, includes skin, cooked, boiled, drained, without salt | sodium 3 mg; fat 0.36 g | Boiled is narrower than generic cooked without added fat. |

## USDA methodology cited

SR28 ground-beef notes, public PDF `https://fdc.nal.usda.gov/fdc-datasets/SR-Legacy-Archive/sr28_doc.pdf`: "Ground beef crumbles were cooked in a pre-heated Westbend electric skillet for 5.3 min (final internal temperature of 160°F (71°C)), and drained in a colander. ... No fat was added during cooking."

SR28 cooking glossary: roasted means cooked uncovered in an oven with no liquid added. Published meat-only roasted chicken already uses that convention for catalog `roasted-without-added-fat`.

## What this pass does not change

The remaining held-233 groups outside these 96 ids were not reopened. The 221 unresolved ids, the two import holds, the Q-018 and third-pass rejects, and the 123 branded items were not reviewed. Identity guards stay in place for later passes.
