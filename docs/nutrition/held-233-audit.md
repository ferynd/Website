# Held 233 audit (#63, Q-018 HELD and third-pass HELD)

This pass reviews the 233 adjudication-held catalog items against the three pinned USDA bulk files: Foundation 2026-10-29, SR Legacy 2018-04, and FNDDS 2021-2023. The official public zips were downloaded outside the checkout, and all six SHA-256 hashes matched `scripts/nutrition/researchConfig.ts`. No FDC API, no API key, no Drive fetch, no production write, and no write-flag flip. Matching used the documented-attributes rubric James adopted in issue #215 on 2026-11-10. Identity guards stayed in place: no superclass or neighbor standing in for the named identity, no branded SKU standing in for a generic profile, and raw/cooked, drained/undrained, and added-salt/fat distinctions kept. Clear matches are imported in the [held-233 import report](population-batch-held-import.md). Borderline matches stay unpublished proposals in this report. The 123 branded items were not reviewed. Both write flags stay false.

Related: [Q-018 verdicts](adjudications/q018-gemini-200-verdicts.json) · [A1 evidence matrix](a1-evidence-matrix.md) · [recovery import](population-batch-recovery-import.md) · [FNDDS import](population-batch-fndds-import.md) · [research pipeline](research-pipeline.md) · [rubric-refinement audit](rubric-refinement-policy-audit.md)

## Scope reconstruction

The 48 Q-018 HELD ids and reasons are in the committed verdict file. The 185 third-pass HELD ids and the 21 third-pass REJECTED ids live in Drive files linked from issue #215. Drive was not fetched. After removing the 221 remaining unresolved ids, the 48 Q-018 holds, the 7 Q-018 rejects, and the two import holds (`pomegranate-arils-raw`, `olive-oil-extra-virgin-as-sold`) from the 484 unpublished usda-first ids, 206 leftover ids remain. That leftover set is exactly third-pass HELD 185 plus third-pass REJECTED 21.

Thirteen REJECTED pairings are named in issue #215 comments. Eight further leftover ids are contradiction pairings of the same class and stay unpublished as reject-class holds. The per-item table below covers the 48 Q-018 holds plus the 185 leftover ids that are not in that 21-id reject set.

| Pool | Count |
| --- | ---: |
| Q-018 HELD | 48 |
| Third-pass HELD, reconstructed | 185 |
| Held items reviewed | 233 |
| Clear matches imported | 38 |
| Unpublished proposals | 19 |
| Remaining holds | 176 |

## Review rule

Each id was searched against the full pinned files, not the six-candidate bundle that produced many of the original holds. A record was accepted only when the material food-class attributes of the manifest identity are supported by the record or by USDA naming taxonomy, with no contradiction, and when energy, protein, carbohydrate, total fat, and sodium are present after parse. Recovery precedents used here: boiled beets accepted via the with-salt sibling contrast; boiled lentils accepted from USDA `cooked, boiled, without salt` for the drained unsalted catalog state; whole spice seeds accepted from USDA `Spices, X seed`; published milk as-sold defaults to vitamin A/D fortified; published fish `cooked, dry heat` maps to catalog `cooked-dry-heat-without-added-fat`; FNDDS 100% juice names document the 100% attribute. Absence of a variant qualifier is not treated as proof of the opposite, and added salt or a wrong fat percentage is not ignored. Reviewer of record: `grok-63-held-audit`.

## Imported clear matches

| Manifest id | Source | FDC ID | Description |
| --- | --- | ---: | --- |
| adzuki-bean-boiled-drained-without-added-salt | SR 2018-04 | 173728 | Beans, adzuki, mature seeds, cooked, boiled, without salt |
| apple-juice-100-percent-ready-to-drink | FNDDS 2024-10-31 | 2709320 | Apple juice, 100% |
| asparagus-boiled-drained-without-added-salt | SR 2018-04 | 168390 | Asparagus, cooked, boiled, drained |
| black-bean-boiled-drained-without-added-salt | SR 2018-04 | 173735 | Beans, black, mature seeds, cooked, boiled, without salt |
| black-eyed-pea-boiled-drained-without-added-salt | SR 2018-04 | 173759 | Cowpeas, common (blackeyes, crowder, southern), mature seeds, cooked, boiled, without salt |
| chickpea-boiled-drained-without-added-salt | SR 2018-04 | 173757 | Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled, without salt |
| cod-atlantic-cooked-dry-heat-without-added-fat | SR 2018-04 | 171956 | Fish, cod, Atlantic, cooked, dry heat |
| cottage-cheese-4-percent-fat-as-sold | FD 2026-10-29 | 2346384 | Cottage cheese, full fat, large or small curd |
| cumin-whole-dried-seed | SR 2018-04 | 170923 | Spices, cumin seed |
| evaporated-milk-nonfat-as-sold | SR 2018-04 | 170878 | Milk, canned, evaporated, nonfat, with added vitamin A and vitamin D |
| fava-bean-boiled-drained-without-added-salt | SR 2018-04 | 173753 | Broadbeans (fava beans), mature seeds, cooked, boiled, without salt |
| flaxseed-oil-as-sold | SR 2018-04 | 167702 | Oil, flaxseed, cold pressed |
| grape-juice-100-percent-ready-to-drink | FNDDS 2024-10-31 | 2709325 | Grape juice, 100% |
| great-northern-bean-boiled-drained-without-added-salt | SR 2018-04 | 175191 | Beans, great northern, mature seeds, cooked, boiled, without salt |
| haddock-cooked-dry-heat-without-added-fat | SR 2018-04 | 174198 | Fish, haddock, cooked, dry heat |
| halibut-cooked-dry-heat-without-added-fat | SR 2018-04 | 174201 | Fish, halibut, Atlantic and Pacific, cooked, dry heat |
| hazelnut-raw-unsalted | FD 2026-10-29 | 2515375 | Nuts, hazelnuts or filberts, raw |
| ketchup-as-sold | SR 2018-04 | 168556 | Catsup |
| kidney-bean-boiled-drained-without-added-salt | SR 2018-04 | 173740 | Beans, kidney, all types, mature seeds, cooked, boiled, without salt |
| kiwifruit-gold-raw | SR 2018-04 | 168211 | Kiwifruit, ZESPRI SunGold, raw |
| mackerel-atlantic-cooked-dry-heat-without-added-fat | SR 2018-04 | 175120 | Fish, mackerel, Atlantic, cooked, dry heat |
| mahi-mahi-cooked-dry-heat-without-added-fat | SR 2018-04 | 171992 | Fish, mahimahi, cooked, dry heat |
| milk-low-fat-1-percent-as-sold | FD 2026-10-29 | 746772 | Milk, lowfat, fluid, 1% milkfat, with added vitamin A and vitamin D |
| milk-nonfat-as-sold | FD 2026-10-29 | 746776 | Milk, nonfat, fluid, with added vitamin A and vitamin D (fat free or skim) |
| mung-bean-boiled-drained-without-added-salt | SR 2018-04 | 174257 | Mung beans, mature seeds, cooked, boiled, without salt |
| navy-bean-boiled-drained-without-added-salt | SR 2018-04 | 173746 | Beans, navy, mature seeds, cooked, boiled, without salt |
| pecan-raw-unsalted | FD 2026-10-29 | 2346395 | Nuts, pecans, halves, raw |
| pineapple-juice-100-percent-ready-to-drink | FNDDS 2024-10-31 | 2709329 | Pineapple juice, 100% |
| pinto-bean-boiled-drained-without-added-salt | SR 2018-04 | 175200 | Beans, pinto, mature seeds, cooked, boiled, without salt |
| radish-red-raw | FD 2026-10-29 | 2747665 | Radishes, red, raw |
| sea-bass-cooked-dry-heat-without-added-fat | SR 2018-04 | 173694 | Fish, sea bass, mixed species, cooked, dry heat |
| split-pea-green-boiled-drained-without-added-salt | SR 2018-04 | 172429 | Peas, split, mature seeds, cooked, boiled, without salt |
| swordfish-cooked-dry-heat-without-added-fat | SR 2018-04 | 173704 | Fish, swordfish, cooked, dry heat |
| tilapia-cooked-dry-heat-without-added-fat | SR 2018-04 | 175177 | Fish, tilapia, cooked, dry heat |
| tuna-albacore-canned-oil-packed-drained | SR 2018-04 | 175157 | Fish, tuna, white, canned in oil, drained solids |
| tuna-yellowfin-cooked-dry-heat-without-added-fat | SR 2018-04 | 172006 | Fish, tuna, yellowfin, fresh, cooked, dry heat |
| walnut-english-raw-unsalted | FD 2026-10-29 | 2346394 | Nuts, walnuts, English, halves, raw |
| yellow-summer-squash-raw | FD 2026-10-29 | 2685569 | Squash, summer, yellow, includes skin, raw |

## Unpublished proposals

These ids have a nearby pinned record, but one material attribute is still undocumented. They stay unpublished.

| Manifest id | Why it stays a proposal |
| --- | --- |
| date-deglet-noor-dried-unsweetened | SR 171726 'Dates, deglet noor' is the named cultivar, but dried and unsweetened are not in the title. |
| date-medjool-dried-unsweetened | SR 168191 'Dates, medjool' is the named cultivar, but dried and unsweetened are not in the title. |
| evaporated-milk-whole-as-sold | FNDDS 2705399 is evaporated whole milk; SR evaporated records do not say whole. Mapped-input derivation needs a separate review. |
| fig-dried-unsweetened | Foundation 746768 and SR 174665 'Figs, dried, uncooked' are core-complete, but unsweetened is not documented. |
| flaxseed-whole-raw-unsalted | SR 169414 'Seeds, flaxseed' has whole-seed portions, but raw and unsalted are not in the title. |
| goat-milk-whole-as-sold | SR 171278 is fluid goat milk with added vitamin D; whole fat is not documented. |
| goji-berry-dried-unsweetened | SR 173032 is dried goji berries; unsweetened is not documented. |
| hemp-seed-hulled-raw-unsalted | SR 170148 documents hulled hemp seed; raw and unsalted are not in the title. |
| mushroom-king-oyster-raw | Foundation 2003599 names king oyster mushroom, but the description and inputs do not document raw. Recovery held Foundation portobello for the same raw-state gap. |
| mushroom-lion-s-mane-raw | Foundation 1999626 names lion's mane mushroom, but the description and inputs do not document raw. |
| naan-plain-as-sold | SR 171845 is plain refrigerated commercial naan. FNDDS 2707613 maps to whole-wheat naan. As-sold formulation is close but not imported. |
| peach-raw | Foundation 325430 and SR 169928 are yellow peaches, raw. The catalog peach identity does not choose yellow over white. |
| pita-bread-white-as-sold | SR 174915 is white enriched pita; SR 172816 is white unenriched. The catalog does not choose enrichment. |
| poppy-seed-raw-unsalted | SR 171330 'Spices, poppy seed' is the spice form; raw and unsalted are not documented. |
| prune-dried-unsweetened | SR 168162 'Plums, dried (prunes), uncooked' is core-complete; Foundation 2758978 lacks core fields. Unsweetened is not documented. |
| sage-dried | SR 170935 is ground sage. Published dried herbs use USDA 'dried' titles; sage does not. |
| sheep-milk-whole-as-sold | SR 170882 is fluid sheep milk; whole fat is not documented. |
| watermelon-seed-hulled-raw-unsalted | SR 169407 documents hulled watermelon seed kernels; raw and unsalted are not in the title. |
| zante-currant-dried-unsweetened | SR 171724 'Currants, zante, dried' documents dried Zante currants; unsweetened is not documented. |

## Remaining holds by cure path

### Truly missing from the three pinned USDA files (6)

No pinned USDA record documents the named identity.

- `almond-flour-blanched-dry` — Almond flour, blanched, dry. Foundation 2261420 is almond flour; blanched is not documented, and no blanched almond-flour record exists.
- `apple-butter-sweetened-as-sold` — Apple butter, sweetened, as-sold. No apple butter record exists in the three pinned files.
- `chicken-breast-deli-sliced-as-sold` — Chicken breast, deli sliced, as-sold. No deli-sliced chicken breast record exists in the three pinned files.
- `grapes-concord-raw` — Grapes, Concord, raw. No Concord grape record exists in the three pinned files.
- `rice-basmati-cooked-in-water-without-added-salt` — Rice, basmati, cooked-in-water-without-added-salt. No basmati rice record exists in the three pinned files.
- `rice-basmati-dry` — Rice, basmati, dry. No basmati rice record exists in the three pinned files.

### Needs an explicit salt, drain, or fat policy decision (65)

A nearby record exists, but salt, drain, fat, or cooking-medium is undocumented or contradicted.

- `barley-pearled-cooked-in-water-without-added-salt` — Barley, pearled, cooked-in-water-without-added-salt. SR 170285 is cooked pearled barley; water-only and no added salt are not documented.
- `beef-broth-no-added-salt-ready-to-use` — Beef broth, no added salt, ready-to-use. Ready-to-serve beef broth records do not document no added salt. Reduced-sodium is a different product.
- `beef-liver-cooked-without-added-fat` — Beef liver, cooked-without-added-fat. Cooked beef liver records are braised or pan-fried, not generic cooked without added fat.
- `bell-pepper-red-cooked-without-added-fat` — Bell pepper, red, cooked-without-added-fat. Source calls the pepper sweet red, not explicitly bell; boiled/drained cooking is narrower than generic cooked without added fat.
- `broccoli-frozen-as-sold-no-added-salt` — Broccoli, frozen-as-sold-no-added-salt. Frozen unprepared chopped broccoli, but no-added-salt state is unverified. Source also narrows cut to chopped.
- `brussels-sprouts-frozen-as-sold-no-added-salt` — Brussels sprouts, frozen-as-sold-no-added-salt. SR 169972 is frozen unprepared Brussels sprouts; no added salt is not documented.
- `buckwheat-groats-cooked-in-water-without-added-salt` — Buckwheat groats, cooked-in-water-without-added-salt. SR 170686 is roasted cooked buckwheat groats; water-only and no added salt are not documented.
- `bulgur-cooked-in-water-without-added-salt` — Bulgur, cooked-in-water-without-added-salt. SR 170287 is cooked bulgur; water-only and no added salt are not documented.
- `butternut-squash-cooked-without-added-fat` — Butternut squash, cooked-without-added-fat. Cooked butternut records are baked or boiled, with or without salt. Generic cooked without added fat is not documented.
- `cabbage-green-boiled-drained-without-added-salt` — Cabbage, green, boiled-drained-without-added-salt. Cooked drained no-salt cabbage is explicit; green rather than red/other cabbage is not stated.
- `caper-brined-drained` — Caper, brined-drained. SR 172238 is canned capers; drained solids are not documented.
- `cauliflower-frozen-as-sold-no-added-salt` — Cauliflower, frozen-as-sold-no-added-salt. Source is frozen cauliflower unprepared; absence of added salt is not documented.
- `chicken-drumstick-meat-and-skin-roasted-without-added-fat` — Chicken drumstick, meat and skin, roasted-without-added-fat. SR 173612 is roasted drumstick meat and skin; without added fat is not documented.
- `chicken-thigh-meat-and-skin-roasted-without-added-fat` — Chicken thigh, meat and skin, roasted-without-added-fat. SR 173625 is roasted thigh meat and skin; without added fat is not documented.
- `chicken-wing-meat-and-skin-roasted-without-added-fat` — Chicken wing, meat and skin, roasted-without-added-fat. SR 173630 is roasted wing meat and skin; without added fat is not documented.
- `couscous-plain-cooked-in-water-without-added-salt` — Couscous, plain, cooked-in-water-without-added-salt. SR 169700 is cooked couscous; water-only and no added salt are not documented.
- `duck-breast-meat-and-skin-roasted-without-added-fat` — Duck breast, meat and skin, roasted-without-added-fat. SR 171510 is roasted duck breast meat and skin; without added fat is not documented.
- `duck-leg-meat-and-skin-roasted-without-added-fat` — Duck leg, meat and skin, roasted-without-added-fat. SR 171112 is roasted duck leg meat and skin; without added fat is not documented.
- `edamame-shelled-boiled-drained-without-added-salt` — Edamame, shelled, boiled-drained-without-added-salt. Cooked edamame records do not document shelled, drained, and no added salt together.
- `goose-meat-and-skin-roasted-without-added-fat` — Goose, meat and skin, roasted-without-added-fat. SR 172412 is roasted goose meat and skin; without added fat is not documented.
- `green-bean-frozen-as-sold-no-added-salt` — Green bean, frozen-as-sold-no-added-salt. Frozen unprepared green beans are explicit, but absence of added salt is not established.
- `green-pea-frozen-as-sold-no-added-salt` — Green pea, frozen-as-sold-no-added-salt. Frozen green peas unprepared are explicit; without-added-salt formulation is not in the record description.
- `ground-beef-70-percent-lean-30-percent-fat-pan-browned-drained-raw-formulation-70-30` — Ground beef, 70% lean / 30% fat, pan-browned-drained. SR 169473 is 70/30 pan-browned crumbles; drained fat is not documented.
- `ground-beef-75-percent-lean-25-percent-fat-pan-browned-drained-raw-formulation-75-25` — Ground beef, 75% lean / 25% fat, pan-browned-drained. SR 174040 is 75/25 pan-browned crumbles; drained fat is not documented.
- `ground-beef-80-percent-lean-20-percent-fat-pan-browned-drained-raw-formulation-80-20` — Ground beef, 80% lean / 20% fat, pan-browned-drained. 80/20 crumbles cooked pan-browned are explicit, but whether cooking fat was drained is not documented; this materially changes fats and energy.
- `ground-beef-85-percent-lean-15-percent-fat-pan-browned-drained-raw-formulation-85-15` — Ground beef, 85% lean / 15% fat, pan-browned-drained. 85/15 crumbles cooked pan-browned are explicit, but drained-fat procedure is not confirmed.
- `ground-beef-90-percent-lean-10-percent-fat-pan-browned-drained-raw-formulation-90-10` — Ground beef, 90% lean / 10% fat, pan-browned-drained. 90/10 crumbles cooked pan-browned are explicit, but drained-fat procedure is not confirmed.
- `ground-beef-93-percent-lean-7-percent-fat-pan-browned-drained-raw-formulation-93-7` — Ground beef, 93% lean / 7% fat, pan-browned-drained. 93/7 crumbles cooked pan-browned are explicit, but drained-fat procedure is not confirmed.
- `ground-beef-95-percent-lean-5-percent-fat-pan-browned-drained-raw-formulation-95-5` — Ground beef, 95% lean / 5% fat, pan-browned-drained. 95/5 crumbles cooked pan-browned are explicit, but drained-fat procedure is not confirmed.
- `ground-beef-97-percent-lean-3-percent-fat-pan-browned-drained-raw-formulation-97-3` — Ground beef, 97% lean / 3% fat, pan-browned-drained. SR 174756 is 97/3 pan-browned crumbles; drained fat is not documented.
- `ground-bison-cooked-without-added-fat` — Ground bison, cooked-without-added-fat. Foundation and SR ground bison records are raw. No cooked ground bison record documents without added fat.
- `ground-chicken-pan-browned-drained` — Ground chicken, pan-browned-drained. Pan-browned crumbles are explicit, but drainage and the target-required lean/fat formulation are not known.
- `ground-lamb-cooked-without-added-fat` — Ground lamb, cooked-without-added-fat. SR 172544 is broiled ground lamb; without added fat is not documented.
- `ground-pork-pan-fried-drained` — Ground pork, pan-fried-drained. Cooked ground pork records split lean percentage; drained is not documented.
- `ground-pork-raw` — Ground pork, raw. Raw ground pork records split 72/28, 84/16, and 96/4. The catalog does not choose.
- `ground-turkey-85-percent-lean-15-percent-fat-pan-browned-drained-raw-formulation-85-15` — Ground turkey, 85% lean / 15% fat, pan-browned-drained. Ground turkey records are 93/7, fat-free, or unspecified. 85/15 pan-browned drained is not documented.
- `millet-cooked-in-water-without-added-salt` — Millet, cooked-in-water-without-added-salt. SR 168871 is cooked millet; water-only and no added salt are not documented.
- `mushroom-shiitake-cooked-without-added-fat` — Mushroom, shiitake, cooked-without-added-fat. SR 168437 is cooked shiitake without salt; cooking method and added fat are not documented.
- `pasta-whole-wheat-cooked-drained-without-added-salt` — Pasta, whole wheat, cooked-drained-without-added-salt. SR 168910 is cooked whole-wheat pasta; drained and no added salt are not documented.
- `peanut-butter-salted-and-sweetened-as-sold` — Peanut butter, salted and sweetened, as-sold. Peanut butter records document salt or creamy style, not salted and sweetened together.
- `pork-sausage-fresh-pan-fried-drained` — Pork sausage, fresh, pan-fried-drained. Fresh pork sausage records do not document pan-fried and drained.
- `pork-tenderloin-roasted-without-added-fat` — Pork tenderloin, roasted-without-added-fat. FNDDS pork tenderloin does not document roasted without added fat.
- `pumpkin-puree-canned-no-added-salt` — Pumpkin puree, canned-no-added-salt. Canned pumpkin without salt is explicit, but puréed versus whole/chunk/cooked mass is not documented in the selected description. Verify reference commodity form.
- `quinoa-cooked-in-water-without-added-salt` — Quinoa, cooked-in-water-without-added-salt. Cooked quinoa is explicit, but cooking medium and no-added-salt state are unverified.
- `rice-brown-long-grain-cooked-in-water-without-added-salt` — Rice, brown long-grain, cooked-in-water-without-added-salt. Brown long-grain cooked rice is explicit, but water-only, no added salt preparation is not source-verified.
- `rice-noodles-cooked-drained-without-added-salt` — Rice noodles, cooked-drained-without-added-salt. SR 168914 is cooked rice noodles; drained and no added salt are not documented.
- `rice-white-long-grain-enriched-cooked-in-water-without-added-salt` — Rice, white long-grain, enriched, cooked-in-water-without-added-salt. Enriched cooked white long-grain rice is explicit, but source does not establish unsalted water-only cooking; a salted sibling is insufficient alone.
- `salmon-sockeye-wild-cooked-dry-heat-without-added-fat` — Salmon, sockeye, wild, cooked-dry-heat-without-added-fat. Cooked sockeye dry heat is explicit, but wild-caught state is not, unlike the related raw source.
- `soybean-mature-boiled-drained-without-added-salt` — Soybean, mature, boiled-drained-without-added-salt. The only cooked mature soybean record, SR 174299, is boiled with salt.
- `spaghetti-squash-cooked-without-added-fat` — Spaghetti squash, cooked-without-added-fat. FNDDS 2710001 is cooked spaghetti squash; without added fat is not documented.
- `spinach-frozen-as-sold-no-added-salt` — Spinach, frozen-as-sold-no-added-salt. Frozen unprepared spinach is explicit, but absence of added salt is not verified.
- `sunflower-seed-butter-unsweetened-as-sold` — Sunflower seed butter, unsweetened, as-sold. Sunflower seed butter records document salt, not unsweetened.
- `sweet-corn-kernels-boiled-drained-without-added-salt` — Sweet corn kernels, boiled-drained-without-added-salt. Source is yellow corn cooked from frozen; target does not specify frozen prior state or yellow versus white kernels.
- `sweet-corn-kernels-canned-drained` — Sweet corn kernels, canned-drained. Source is yellow drained canned corn; catalog target does not select yellow versus white corn and the nutrient composition can vary by variety.
- `sweet-corn-kernels-frozen-as-sold-no-added-salt` — Sweet corn kernels, frozen-as-sold-no-added-salt. Source is yellow frozen unprepared corn; target does not select color and unsalted formulation is not explicit.
- `sweet-potato-orange-flesh-baked-without-added-fat` — Sweet potato, orange flesh, baked-without-added-fat. Source is baked sweet potato flesh with skin excluded at consumption, but does not explicitly establish orange flesh or without-added-fat preparation.
- `sweet-potato-orange-flesh-boiled-drained-without-added-salt` — Sweet potato, orange flesh, boiled-drained-without-added-salt. Source is boiled sweet potato without skin, but orange flesh, drained and salt-free preparation are not established.
- `taro-cooked-without-added-fat` — Taro, cooked-without-added-fat. SR 168486 is cooked taro without salt; without added fat is not documented.
- `tomato-crushed-canned-no-added-salt` — Tomato, crushed, canned-no-added-salt. Canned crushed tomatoes are explicit, but no-added-salt formulation is not.
- `tomato-crushed-canned-with-salt` — Tomato, crushed, canned-with-salt. Canned crushed tomato records do not document added salt.
- `tomato-diced-canned-no-added-salt` — Tomato, diced, canned-no-added-salt. Canned diced red ripe tomatoes are explicit, but no-added-salt formulation is not.
- `tomato-diced-canned-with-salt` — Tomato, diced, canned-with-salt. Canned diced tomato records do not document added salt.
- `whipping-cream-30-percent-fat-as-sold` — Whipping cream, 30% fat, as-sold. Light whipping cream is not documented as 30% fat.
- `wild-rice-cooked-in-water-without-added-salt` — Wild rice, cooked-in-water-without-added-salt. SR 168897 is cooked wild rice; water-only and no added salt are not documented.
- `zucchini-cooked-without-added-fat` — Zucchini, cooked-without-added-fat. Boiled, drained, without salt is a narrower cooking method than the generic cooked-without-added-fat target. Define a default preparation or a distinct boiled variant.

### Needs a record that documents the named identity, form, or formulation (69)

A nearby record exists, but the named identity, form, enrichment, cultivar, or formulation is undocumented.

- `apple-cooked-without-added-sugar` — Apple, cooked-without-added-sugar. Cooked apple records are peeled boiled or microwaved. Generic cooked without added sugar is not documented.
- `apple-dried-unsweetened` — Apple, dried-unsweetened. Dried apple records are sulfured. Unsulfured unsweetened dried apple is not documented.
- `apricot-dried-unsweetened` — Apricot, dried-unsweetened. Dried apricot records are sulfured. Unsulfured unsweetened dried apricot is not documented.
- `avocado-oil-refined-as-sold` — Avocado oil, refined, as-sold. SR 173573 is avocado oil; refined is not documented.
- `bacon-raw` — Bacon, raw. SR 168277 is unprepared cured bacon. Raw as-sold cure and slice form need a formulation decision.
- `beef-jerky-plain-as-sold` — Beef jerky, plain, as-sold. SR 167536 is chopped and formed beef jerky. FNDDS jerky is a survey composite.
- `beer-lager-ready-to-drink` — Beer, lager, ready-to-drink. USDA regular beer composite does not identify lager style or the intended alcohol/residual sugar composition.
- `black-pepper-dry-ground-or-powdered` — Black pepper, dry-ground-or-powdered. The source only names black pepper spice, without specifying powdered/ground form. Verify source form rather than assume it.
- `buckwheat-flour-dry` — Buckwheat flour, dry. SR 170687 is whole-groat buckwheat flour. The catalog does not choose whole-groat vs light.
- `buckwheat-groats-dry` — Buckwheat groats, dry. Buckwheat groat records are roasted. Unroasted dry groats are not documented.
- `cardamom-dry-ground-or-powdered` — Cardamom, dry-ground-or-powdered. SR 170919 is cardamom spice; ground form is not documented.
- `cayenne-pepper-dry-ground-or-powdered` — Cayenne pepper, dry-ground-or-powdered. SR 170932 is red or cayenne pepper spice; ground form is not documented.
- `chestnut-roasted` — Chestnut, roasted. Roasted chestnut records split Japanese, Chinese, and European. The catalog does not choose.
- `cinnamon-cassia-dry-ground-or-powdered` — Cinnamon, cassia, dry-ground-or-powdered. Ground cinnamon is explicit, but species cassia versus Ceylon is not in this source title or cited taxonomic evidence.
- `coffee-liqueur-ready-to-drink` — Coffee liqueur, ready-to-drink. Candidate specifies 53 proof/26.5% ABV. Target does not specify proof; alcohol concentration and sugar are material to nutrient values.
- `coriander-seed-dry-ground-or-powdered` — Coriander seed, dry-ground-or-powdered. SR 170922 is coriander seed, already published as whole seed. Ground form is not documented.
- `corn-grits-enriched-cooked-in-water-without-added-salt` — Corn grits, enriched, cooked-in-water-without-added-salt. Enriched cooked grits without salt exist for white and yellow. The catalog does not choose color.
- `cornmeal-enriched-dry` — Cornmeal, enriched, dry. Enriched cornmeal records split yellow vs white and degermed vs bolted. The catalog does not choose.
- `cumin-dry-ground-or-powdered` — Cumin, dry-ground-or-powdered. Cumin seed is not evidence of ground or powdered form; do not silently reuse the same record for two unverified states.
- `durian-raw` — Durian, raw. SR 168192 is durian raw or frozen. Raw-only is not documented.
- `edamame-frozen-as-sold-shelled` — Edamame, frozen-as-sold-shelled. Frozen edamame records do not document shelled as-sold.
- `egg-noodles-cooked-drained-without-added-salt` — Egg noodles, cooked-drained-without-added-salt. Cooked egg-noodle records split enriched vs unenriched and with vs without salt. Drained is not documented.
- `egg-noodles-dry` — Egg noodles, dry. Dry egg noodles split enriched vs unenriched. The catalog does not choose.
- `egg-roll-wrappers-as-sold` — Egg roll wrappers, as-sold. SR 172802 combines wonton wrappers and egg roll wrappers.
- `emmer-farro-dry` — Emmer farro, dry. Foundation 2710828 is pearled farro; SR spelt is a different grain. Emmer vs pearled farro is unresolved.
- `english-muffin-plain-as-sold` — English muffin, plain, as-sold. SR english muffins mix plain with sourdough and vary enrichment and calcium propionate. Plain-only identity is not established.
- `ground-chicken-raw` — Ground chicken, raw. Raw ground chicken is explicit, but catalog notes require a defined lean/fat composition before population.
- `ham-cooked-as-sold` — Ham, cooked, as-sold. Ham records split extra-lean, regular, water-added, and deli. The catalog does not choose.
- `hamburger-bun-as-sold` — Hamburger bun, as-sold. FNDDS hamburger buns are white, wheat, whole wheat, or multigrain. The catalog does not choose a flour.
- `herbal-tea-brewed-unsweetened-ready-to-drink` — Herbal tea, brewed, unsweetened, ready-to-drink. The source is a mixture of herbal teas other than chamomile, rather than generic herbal tea; no-sugar preparation is not explicitly documented.
- `honey-mustard-as-sold` — Honey mustard, as-sold. Pinned honey mustard records are salad dressings or dips, not a documented condiment baseline.
- `hot-dog-bun-as-sold` — Hot dog bun, as-sold. SR 172796 is hamburger or hotdog rolls combined. FNDDS hot dog buns vary by flour. The catalog does not choose.
- `jackfruit-ripe-raw` — Jackfruit, ripe, raw. SR 174687 is raw jackfruit; ripe is not documented.
- `lentil-black-boiled-drained-without-added-salt` — Lentil, black, boiled-drained-without-added-salt. Cooked lentil records are generic or red; black lentils are not documented.
- `lentil-red-boiled-drained-without-added-salt` — Lentil, red, boiled-drained-without-added-salt. SR 174284 is raw pink or red lentils. No cooked red-lentil record exists.
- `lima-bean-boiled-drained-without-added-salt` — Lima bean, boiled-drained-without-added-salt. Lima records are immature or frozen. Mature boiled lima without salt is not documented.
- `milk-powder-nonfat-as-sold` — Milk powder, nonfat, as-sold. Nonfat dry milk records split regular vs instant and fortified vs unfortified. The catalog does not choose.
- `miso-yellow-as-sold` — Miso, yellow, as-sold. Pinned miso records are generic miso, not yellow miso.
- `molasses-unsulfured-as-sold` — Molasses, unsulfured, as-sold. SR 168820 is generic molasses; unsulfured is not documented.
- `mozzarella-fresh-whole-milk-as-sold` — Mozzarella, fresh, whole milk, as-sold. SR 170845 is whole-milk mozzarella, not documented fresh.
- `olive-oil-refined-as-sold` — Olive oil, refined, as-sold. SR 171413 is olive salad or cooking oil; refined is not documented. Extra-light Foundation oil lacks core fields.
- `orange-juice-pasteurized-not-fortified-ready-to-drink` — Orange juice, pasteurized, not fortified, ready-to-drink. Not-fortified refrigerated no-pulp NFC juice is explicit, but pasteurized versus unpasteurized is not. From-concentrate and pulp differences require a defined baseline.
- `passion-fruit-pulp-raw` — Passion fruit pulp, raw. Passion-fruit records are purple granadilla or FNDDS raw passion fruit. Pulp vs whole and purple vs yellow are unresolved.
- `pasta-rice-corn-blend-gluten-free-cooked-drained-without-added-salt` — Pasta, rice-corn blend, gluten-free, cooked-drained-without-added-salt. Gluten-free pasta records are corn or rice, not a rice-corn blend.
- `peanut-sauce-as-sold` — Peanut sauce, as-sold. FNDDS 2707546 is peanut sauce with an unspecified recipe.
- `persimmon-raw` — Persimmon, raw. Persimmon records split Japanese vs native. The catalog does not choose.
- `raisin-dried-unsweetened` — Raisin, dried-unsweetened. Source is dark seedless raisins; target does not select dark over golden/seeded, and no-added-sugar formulation is not stated.
- `refried-pinto-beans-fat-free-as-sold` — Refried pinto beans, fat-free, as-sold. SR 172465 is canned fat-free refried beans; pinto is not documented.
- `refried-pinto-beans-traditional-as-sold` — Refried pinto beans, traditional, as-sold. SR 172438 is canned traditional refried beans; pinto is not documented.
- `rice-cake-plain-as-sold` — Rice cake, plain, as-sold. SR rice cakes are brown-rice cakes, often flavored. Plain white rice cake as sold is not documented.
- `rice-flour-white-dry` — Rice flour, white, dry. SR 169714 is white unenriched rice flour. Enrichment is not chosen by the catalog.
- `rice-white-short-grain-cooked-in-water-without-added-salt` — Rice, white short-grain, cooked-in-water-without-added-salt. Short-grain cooked rice records split enriched vs unenriched, and salt is not documented.
- `rice-white-short-grain-dry` — Rice, white short-grain, dry. Short-grain dry rice records split enriched vs unenriched. The catalog does not choose.
- `saffron-dry-ground-or-powdered` — Saffron, dry-ground-or-powdered. SR 170934 is saffron spice; ground form is not documented.
- `salami-as-sold` — Salami, as-sold. Salami records split cooked vs dry, pork vs beef, and branded. The catalog does not choose.
- `salmon-smoked-as-sold` — Salmon, smoked, as-sold. FNDDS 2706292 is smoked salmon; species and process are not documented.
- `scallion-dark-green-tops-raw` — Scallion, dark green tops, raw. Scallion records include tops and bulb. Dark green tops only are not documented.
- `sesame-oil-untoasted-as-sold` — Sesame oil, untoasted, as-sold. SR 171016 is sesame salad or cooking oil; untoasted is not documented.
- `soba-noodles-wheat-buckwheat-blend-cooked-drained-without-added-salt` — Soba noodles, wheat-buckwheat blend, cooked-drained-without-added-salt. SR 168907 is cooked soba; wheat-buckwheat blend, drained, and no added salt are not documented.
- `soba-noodles-wheat-buckwheat-blend-dry` — Soba noodles, wheat-buckwheat blend, dry. SR 168906 is dry soba; wheat-buckwheat blend is not documented.
- `sorghum-flour-dry` — Sorghum flour, dry. Foundation sorghum flour records split pearled, pre-gelatinized, and organic. The catalog does not choose.
- `sugar-dark-brown-as-sold` — Sugar, dark brown, as-sold. SR 168833 is generic brown sugar; dark vs light is not documented.
- `sugar-light-brown-as-sold` — Sugar, light brown, as-sold. SR 168833 is generic brown sugar; dark vs light is not documented.
- `tamarind-pulp-raw` — Tamarind pulp, raw. SR 167763 is raw tamarinds; pulp is not documented.
- `walnut-black-raw-unsalted` — Walnut, black, raw-unsalted. SR 170186 is dried black walnuts, not raw.
- `wheat-berries-dry` — Wheat berries, dry. Wheat berry records are hard red spring, hard red winter, or hard white. The catalog does not choose.
- `white-pepper-dry-ground-or-powdered` — White pepper, dry-ground-or-powdered. SR 170933 is white pepper spice; ground form is not documented.
- `wine-rose-dry-ready-to-drink` — Wine, rose, dry, ready-to-drink. Generic rose wine candidate does not identify dry sweetness or actual alcohol and residual sugar.
- `wonton-wrappers-as-sold` — Wonton wrappers, as-sold. SR 172802 combines wonton wrappers and egg roll wrappers.

### Needs a branded or manufacturer label (8)

The available records are branded SKUs, restaurant composites, or otherwise not a generic profile.

- `american-cheese-pasteurized-process-as-sold` — American cheese, pasteurized process, as-sold. Foundation American cheese is restaurant; FNDDS American cheese is a survey composite. No generic pasteurized-process record.
- `bagel-plain-as-sold` — Bagel, plain, as-sold. This is an enriched, calcium-propionate-containing composite that also includes onion, poppy and sesame bagels. Plain-only identity and default formulation are not established.
- `hummus-plain-as-sold` — Hummus, plain, as-sold. Foundation and SR commercial hummus records are branded. Home-prepared hummus is a different product.
- `kefir-plain-low-fat-as-sold` — Kefir, plain, low fat, as-sold. SR kefir records are LIFEWAY branded. FNDDS kefir does not document plain low-fat.
- `marmite-yeast-extract-as-sold` — Marmite yeast extract, as-sold. USDA has generic yeast extract spread, not Marmite. A branded SKU cannot stand in for the named product, and the generic spread is not imported as Marmite.
- `parmesan-grated-shelf-stable-as-sold` — Parmesan, grated, shelf-stable, as-sold. Foundation grated parmesan has branded inputs; shelf-stable is not documented.
- `pesto-basil-as-sold` — Pesto, basil, as-sold. SR pesto records are branded or split refrigerated vs shelf-stable. No generic basil pesto baseline.
- `wheat-cracker-plain-as-sold` — Wheat cracker, plain, as-sold. Pinned cracker records are branded SKUs or other cracker types. No generic plain wheat cracker record.

### Needs a species, cut, trim, or grade record (28)

The available records split species, cut, trim, or grade, and the catalog does not choose.

- `beef-brisket-lean-and-fat-braised-drained` — Beef brisket, lean and fat, braised-drained. Brisket records split whole vs flat half and trim. Drained braise is not documented.
- `beef-brisket-lean-and-fat-raw` — Beef brisket, lean and fat, raw. Raw brisket records split whole vs flat half, grade, and trim. The catalog does not choose.
- `beef-chuck-lean-and-fat-braised-drained` — Beef chuck, lean and fat, braised-drained. Chuck records are specific subcuts. Generic chuck braised and drained is not documented.
- `beef-chuck-lean-and-fat-raw` — Beef chuck, lean and fat, raw. Chuck records are specific subcuts, grades, and trims. The catalog does not choose.
- `beef-flank-steak-grilled-without-added-fat` — Beef flank steak, grilled-without-added-fat. Flank records are broiled or choice-grade, not generic grilled without added fat.
- `beef-short-ribs-boneless-lean-and-fat-braised-drained` — Beef short ribs, boneless, lean and fat, braised-drained. Short-rib records are chuck short ribs with grade and trim. Drained is not documented.
- `beef-skirt-steak-grilled-without-added-fat` — Beef skirt steak, grilled-without-added-fat. Skirt records split inside vs outside and lean-only vs lean-and-fat.
- `beef-skirt-steak-raw` — Beef skirt steak, raw. Raw skirt records split inside vs outside and grade.
- `beef-tenderloin-lean-grilled-without-added-fat` — Beef tenderloin, lean, grilled-without-added-fat. Tenderloin records are roast or select-grade, not generic grilled without added fat.
- `beef-tenderloin-lean-raw` — Beef tenderloin, lean, raw. Raw tenderloin records are select-grade or Foundation steak composites.
- `beef-top-round-lean-raw` — Beef top round, lean, raw. Raw top round records are select or choice with documented trim.
- `beef-top-round-lean-roasted-without-added-fat` — Beef top round, lean, roasted-without-added-fat. Cooked top round records are grilled, pan-fried, or broiled, not generic roasted without added fat.
- `beef-top-sirloin-lean-grilled-without-added-fat` — Beef top sirloin, lean, grilled-without-added-fat. Candidate is a top-sirloin filet cut with 0-inch trim. Generic top-sirloin steak identity, trim and no-added-fat preparation are not established as the intended default.
- `beef-top-sirloin-lean-raw` — Beef top sirloin, lean, raw. Candidate is specifically select-grade and 1/8-inch trimmed; the generic all-grade raw lean-only top sirloin is not demonstrated.
- `catfish-cooked-dry-heat-without-added-fat` — Catfish, cooked-dry-heat-without-added-fat. Catfish dry-heat records split wild vs farmed channel catfish. The catalog does not choose.
- `catfish-raw` — Catfish, raw. Raw catfish records split wild vs farmed. The catalog does not choose.
- `lamb-leg-lean-cooked-without-added-fat` — Lamb leg, lean, cooked-without-added-fat. Lamb leg records are choice, trimmed, and roasted shank or sirloin. Generic lean cooked without added fat is not documented.
- `lamb-leg-lean-raw` — Lamb leg, lean, raw. Raw lamb leg records are choice with documented trim.
- `lamb-shoulder-lean-and-fat-cooked-without-added-fat` — Lamb shoulder, lean and fat, cooked-without-added-fat. Lamb shoulder records are choice with documented trim and method.
- `oyster-cooked-moist-heat` — Oyster, cooked-moist-heat. Oyster moist-heat records split eastern wild vs Pacific. The catalog does not choose.
- `oyster-raw` — Oyster, raw. Raw oyster records split eastern wild, eastern farmed, and Pacific.
- `pollock-cooked-dry-heat-without-added-fat` — Pollock, cooked-dry-heat-without-added-fat. Pollock dry-heat records split Alaska vs Atlantic.
- `pollock-raw` — Pollock, raw. Raw pollock records split Alaska vs Atlantic, and Foundation pollock is unspecified.
- `pork-loin-chop-boneless-grilled-without-added-fat` — Pork loin chop, boneless, grilled-without-added-fat. Pork loin records are specific chops or Foundation boneless raw loin, not grilled without added fat.
- `pork-shoulder-lean-and-fat-braised-drained` — Pork shoulder, lean and fat, braised-drained. Shoulder records are picnic, Boston butt, or petite tender. Generic shoulder braised and drained is not documented.
- `shrimp-peeled-raw` — Shrimp, peeled, raw. Raw mixed-species shrimp is explicit, but peeled state is not established and additives to retain moisture may materially affect sodium/water.
- `veal-cutlet-lean-cooked-without-added-fat` — Veal cutlet, lean, cooked-without-added-fat. No veal cutlet record documents lean cooked without added fat.
- `venison-lean-raw` — Venison, lean, raw. Venison records are ground, loin, or generic deer. Lean raw venison is not documented.

## Named and reject-class pairings kept unpublished

These leftover ids are outside the 233 held table. Named rejects are from issue #215 comments. The other eight are contradiction pairings kept unpublished even if a later record exists.

| Manifest id | Class | Reason |
| --- | --- | --- |
| jalapeno-pepper-pickled-drained | named reject | Named reject: canned jalapeño 170080 is solids and liquids, not drained. |
| sauerkraut-pickled-drained | named reject | Named reject: canned sauerkraut 169279 is solids and liquids, not drained. |
| tofu-extra-firm-calcium-set-as-sold | named reject | Named reject: firm tofu 172448 is calcium sulfate and nigari, not calcium-set only. |
| leek-dark-green-leaves-raw | named reject | Named reject: leek records are bulb and lower leaf, not dark green leaves only. |
| potato-white-peeled-raw | named reject | Named reject: white potato 170028 is flesh and skin, not peeled. |
| scallion-white-and-pale-green-parts-raw | named reject | Named reject: scallion 170005 includes tops and bulb. |
| tomato-cherry-raw | named reject | Named reject: grape tomato 321360 is not cherry tomato. |
| chicken-rotisserie-meat-and-skin-as-sold | named reject | Named reject: rotisserie 171123 is breast only, not generic meat and skin. |
| cinnamon-ceylon-dry-ground-or-powdered | named reject | Named reject: ground cinnamon 171320 does not document Ceylon. |
| molasses-blackstrap-as-sold | named reject | Named reject: generic molasses 168820 is not blackstrap. |
| wakame-rehydrated-drained | named reject | Named reject: wakame 170496 is raw, not rehydrated and drained. |
| beef-ribeye-boneless-lean-and-fat-raw | named reject | Named reject: available ribeye records are lean-only or a different trim. |
| beef-ribeye-boneless-lean-and-fat-grilled-without-added-fat | named reject | Named reject: available ribeye records are lean-only or a different trim. |
| tofu-firm-magnesium-set-as-sold | reject-class hold | Contradiction hold treated as unpublished reject-class: firm tofu 172448 is calcium sulfate and nigari, not magnesium-set only. |
| tofu-silken-as-sold | reject-class hold | Contradiction hold treated as unpublished reject-class: silken records are branded Mori-Nu. |
| artichoke-heart-raw | reject-class hold | Contradiction hold treated as unpublished reject-class: globe artichoke records are the whole artichoke, not hearts. |
| artichoke-heart-cooked-without-added-fat | reject-class hold | Contradiction hold treated as unpublished reject-class: cooked artichoke records are the whole artichoke, not hearts. |
| cucumber-dill-pickle-pickled-drained | reject-class hold | Contradiction hold treated as unpublished reject-class: dill pickle records do not document drained solids. |
| olive-black-ripe-brined-drained | reject-class hold | Contradiction hold treated as unpublished reject-class: ripe olive records are canned, not documented drained. |
| olive-green-brined-drained | reject-class hold | Contradiction hold treated as unpublished reject-class: green olive records are stuffed Manzanilla or undrained. |
| kimchi-pickled-drained | reject-class hold | Contradiction hold treated as unpublished reject-class: kimchi records do not document drained solids. |

## Per-item decisions (233)

| Manifest id | Lane | Decision | Evidence |
| --- | --- | --- | --- |
| apple-juice-100-percent-ready-to-drink | Q-018 | ACCEPT | Survey (FNDDS) 2709320 "Apple juice, 100%" |
| asparagus-boiled-drained-without-added-salt | Q-018 | ACCEPT | SR Legacy 168390 "Asparagus, cooked, boiled, drained" |
| bagel-plain-as-sold | Q-018 | HOLD | This is an enriched, calcium-propionate-containing composite that also includes onion, poppy and sesame bagels. Plain-only identity and default formulation are not established. |
| beef-top-sirloin-lean-grilled-without-added-fat | Q-018 | HOLD | Candidate is a top-sirloin filet cut with 0-inch trim. Generic top-sirloin steak identity, trim and no-added-fat preparation are not established as the intended default. |
| beef-top-sirloin-lean-raw | Q-018 | HOLD | Candidate is specifically select-grade and 1/8-inch trimmed; the generic all-grade raw lean-only top sirloin is not demonstrated. |
| beer-lager-ready-to-drink | Q-018 | HOLD | USDA regular beer composite does not identify lager style or the intended alcohol/residual sugar composition. |
| bell-pepper-red-cooked-without-added-fat | Q-018 | HOLD | Source calls the pepper sweet red, not explicitly bell; boiled/drained cooking is narrower than generic cooked without added fat. |
| black-bean-boiled-drained-without-added-salt | Q-018 | ACCEPT | SR Legacy 173735 "Beans, black, mature seeds, cooked, boiled, without salt" |
| black-pepper-dry-ground-or-powdered | Q-018 | HOLD | The source only names black pepper spice, without specifying powdered/ground form. Verify source form rather than assume it. |
| broccoli-frozen-as-sold-no-added-salt | Q-018 | HOLD | Frozen unprepared chopped broccoli, but no-added-salt state is unverified. Source also narrows cut to chopped. |
| cabbage-green-boiled-drained-without-added-salt | Q-018 | HOLD | Cooked drained no-salt cabbage is explicit; green rather than red/other cabbage is not stated. |
| cauliflower-frozen-as-sold-no-added-salt | Q-018 | HOLD | Source is frozen cauliflower unprepared; absence of added salt is not documented. |
| chickpea-boiled-drained-without-added-salt | Q-018 | ACCEPT | SR Legacy 173757 "Chickpeas (garbanzo beans, bengal gram), mature seeds, cooked, boiled, without salt" |
| cinnamon-cassia-dry-ground-or-powdered | Q-018 | HOLD | Ground cinnamon is explicit, but species cassia versus Ceylon is not in this source title or cited taxonomic evidence. |
| coffee-liqueur-ready-to-drink | Q-018 | HOLD | Candidate specifies 53 proof/26.5% ABV. Target does not specify proof; alcohol concentration and sugar are material to nutrient values. |
| cumin-dry-ground-or-powdered | Q-018 | HOLD | Cumin seed is not evidence of ground or powdered form; do not silently reuse the same record for two unverified states. |
| cumin-whole-dried-seed | Q-018 | ACCEPT | SR Legacy 170923 "Spices, cumin seed" |
| grape-juice-100-percent-ready-to-drink | Q-018 | ACCEPT | Survey (FNDDS) 2709325 "Grape juice, 100%" |
| green-bean-frozen-as-sold-no-added-salt | Q-018 | HOLD | Frozen unprepared green beans are explicit, but absence of added salt is not established. |
| green-pea-frozen-as-sold-no-added-salt | Q-018 | HOLD | Frozen green peas unprepared are explicit; without-added-salt formulation is not in the record description. |
| ground-beef-80-percent-lean-20-percent-fat-pan-browned-drained-raw-formulation-80-20 | Q-018 | HOLD | 80/20 crumbles cooked pan-browned are explicit, but whether cooking fat was drained is not documented; this materially changes fats and energy. |
| ground-beef-85-percent-lean-15-percent-fat-pan-browned-drained-raw-formulation-85-15 | Q-018 | HOLD | 85/15 crumbles cooked pan-browned are explicit, but drained-fat procedure is not confirmed. |
| ground-beef-90-percent-lean-10-percent-fat-pan-browned-drained-raw-formulation-90-10 | Q-018 | HOLD | 90/10 crumbles cooked pan-browned are explicit, but drained-fat procedure is not confirmed. |
| ground-beef-93-percent-lean-7-percent-fat-pan-browned-drained-raw-formulation-93-7 | Q-018 | HOLD | 93/7 crumbles cooked pan-browned are explicit, but drained-fat procedure is not confirmed. |
| ground-beef-95-percent-lean-5-percent-fat-pan-browned-drained-raw-formulation-95-5 | Q-018 | HOLD | 95/5 crumbles cooked pan-browned are explicit, but drained-fat procedure is not confirmed. |
| ground-chicken-pan-browned-drained | Q-018 | HOLD | Pan-browned crumbles are explicit, but drainage and the target-required lean/fat formulation are not known. |
| ground-chicken-raw | Q-018 | HOLD | Raw ground chicken is explicit, but catalog notes require a defined lean/fat composition before population. |
| herbal-tea-brewed-unsweetened-ready-to-drink | Q-018 | HOLD | The source is a mixture of herbal teas other than chamomile, rather than generic herbal tea; no-sugar preparation is not explicitly documented. |
| orange-juice-pasteurized-not-fortified-ready-to-drink | Q-018 | HOLD | Not-fortified refrigerated no-pulp NFC juice is explicit, but pasteurized versus unpasteurized is not. From-concentrate and pulp differences require a defined baseline. |
| pineapple-juice-100-percent-ready-to-drink | Q-018 | ACCEPT | Survey (FNDDS) 2709329 "Pineapple juice, 100%" |
| pinto-bean-boiled-drained-without-added-salt | Q-018 | ACCEPT | SR Legacy 175200 "Beans, pinto, mature seeds, cooked, boiled, without salt" |
| pumpkin-puree-canned-no-added-salt | Q-018 | HOLD | Canned pumpkin without salt is explicit, but puréed versus whole/chunk/cooked mass is not documented in the selected description. Verify reference commodity form. |
| quinoa-cooked-in-water-without-added-salt | Q-018 | HOLD | Cooked quinoa is explicit, but cooking medium and no-added-salt state are unverified. |
| raisin-dried-unsweetened | Q-018 | HOLD | Source is dark seedless raisins; target does not select dark over golden/seeded, and no-added-sugar formulation is not stated. |
| rice-brown-long-grain-cooked-in-water-without-added-salt | Q-018 | HOLD | Brown long-grain cooked rice is explicit, but water-only, no added salt preparation is not source-verified. |
| rice-white-long-grain-enriched-cooked-in-water-without-added-salt | Q-018 | HOLD | Enriched cooked white long-grain rice is explicit, but source does not establish unsalted water-only cooking; a salted sibling is insufficient alone. |
| salmon-sockeye-wild-cooked-dry-heat-without-added-fat | Q-018 | HOLD | Cooked sockeye dry heat is explicit, but wild-caught state is not, unlike the related raw source. |
| shrimp-peeled-raw | Q-018 | HOLD | Raw mixed-species shrimp is explicit, but peeled state is not established and additives to retain moisture may materially affect sodium/water. |
| spinach-frozen-as-sold-no-added-salt | Q-018 | HOLD | Frozen unprepared spinach is explicit, but absence of added salt is not verified. |
| sweet-corn-kernels-boiled-drained-without-added-salt | Q-018 | HOLD | Source is yellow corn cooked from frozen; target does not specify frozen prior state or yellow versus white kernels. |
| sweet-corn-kernels-canned-drained | Q-018 | HOLD | Source is yellow drained canned corn; catalog target does not select yellow versus white corn and the nutrient composition can vary by variety. |
| sweet-corn-kernels-frozen-as-sold-no-added-salt | Q-018 | HOLD | Source is yellow frozen unprepared corn; target does not select color and unsalted formulation is not explicit. |
| sweet-potato-orange-flesh-baked-without-added-fat | Q-018 | HOLD | Source is baked sweet potato flesh with skin excluded at consumption, but does not explicitly establish orange flesh or without-added-fat preparation. |
| sweet-potato-orange-flesh-boiled-drained-without-added-salt | Q-018 | HOLD | Source is boiled sweet potato without skin, but orange flesh, drained and salt-free preparation are not established. |
| tomato-crushed-canned-no-added-salt | Q-018 | HOLD | Canned crushed tomatoes are explicit, but no-added-salt formulation is not. |
| tomato-diced-canned-no-added-salt | Q-018 | HOLD | Canned diced red ripe tomatoes are explicit, but no-added-salt formulation is not. |
| wine-rose-dry-ready-to-drink | Q-018 | HOLD | Generic rose wine candidate does not identify dry sweetness or actual alcohol and residual sugar. |
| zucchini-cooked-without-added-fat | Q-018 | HOLD | Boiled, drained, without salt is a narrower cooking method than the generic cooked-without-added-fat target. Define a default preparation or a distinct boiled variant. |
| english-muffin-plain-as-sold | third-pass | HOLD | SR english muffins mix plain with sourdough and vary enrichment and calcium propionate. Plain-only identity is not established. |
| hamburger-bun-as-sold | third-pass | HOLD | FNDDS hamburger buns are white, wheat, whole wheat, or multigrain. The catalog does not choose a flour. |
| hot-dog-bun-as-sold | third-pass | HOLD | SR 172796 is hamburger or hotdog rolls combined. FNDDS hot dog buns vary by flour. The catalog does not choose. |
| naan-plain-as-sold | third-pass | PROPOSAL | SR 171845 is plain refrigerated commercial naan. FNDDS 2707613 maps to whole-wheat naan. As-sold formulation is close but not imported. |
| pita-bread-white-as-sold | third-pass | PROPOSAL | SR 174915 is white enriched pita; SR 172816 is white unenriched. The catalog does not choose enrichment. |
| rice-cake-plain-as-sold | third-pass | HOLD | SR rice cakes are brown-rice cakes, often flavored. Plain white rice cake as sold is not documented. |
| wheat-cracker-plain-as-sold | third-pass | HOLD | Pinned cracker records are branded SKUs or other cracker types. No generic plain wheat cracker record. |
| apple-butter-sweetened-as-sold | third-pass | HOLD | No apple butter record exists in the three pinned files. |
| caper-brined-drained | third-pass | HOLD | SR 172238 is canned capers; drained solids are not documented. |
| honey-mustard-as-sold | third-pass | HOLD | Pinned honey mustard records are salad dressings or dips, not a documented condiment baseline. |
| ketchup-as-sold | third-pass | ACCEPT | SR Legacy 168556 "Catsup" |
| marmite-yeast-extract-as-sold | third-pass | HOLD | USDA has generic yeast extract spread, not Marmite. A branded SKU cannot stand in for the named product, and the generic spread is not imported as Marmite. |
| miso-yellow-as-sold | third-pass | HOLD | Pinned miso records are generic miso, not yellow miso. |
| peanut-sauce-as-sold | third-pass | HOLD | FNDDS 2707546 is peanut sauce with an unspecified recipe. |
| pesto-basil-as-sold | third-pass | HOLD | SR pesto records are branded or split refrigerated vs shelf-stable. No generic basil pesto baseline. |
| american-cheese-pasteurized-process-as-sold | third-pass | HOLD | Foundation American cheese is restaurant; FNDDS American cheese is a survey composite. No generic pasteurized-process record. |
| cottage-cheese-4-percent-fat-as-sold | third-pass | ACCEPT | Foundation 2346384 "Cottage cheese, full fat, large or small curd" |
| evaporated-milk-nonfat-as-sold | third-pass | ACCEPT | SR Legacy 170878 "Milk, canned, evaporated, nonfat, with added vitamin A and vitamin D" |
| evaporated-milk-whole-as-sold | third-pass | PROPOSAL | FNDDS 2705399 is evaporated whole milk; SR evaporated records do not say whole. Mapped-input derivation needs a separate review. |
| goat-milk-whole-as-sold | third-pass | PROPOSAL | SR 171278 is fluid goat milk with added vitamin D; whole fat is not documented. |
| kefir-plain-low-fat-as-sold | third-pass | HOLD | SR kefir records are LIFEWAY branded. FNDDS kefir does not document plain low-fat. |
| milk-powder-nonfat-as-sold | third-pass | HOLD | Nonfat dry milk records split regular vs instant and fortified vs unfortified. The catalog does not choose. |
| milk-low-fat-1-percent-as-sold | third-pass | ACCEPT | Foundation 746772 "Milk, lowfat, fluid, 1% milkfat, with added vitamin A and vitamin D" |
| milk-nonfat-as-sold | third-pass | ACCEPT | Foundation 746776 "Milk, nonfat, fluid, with added vitamin A and vitamin D (fat free or skim)" |
| mozzarella-fresh-whole-milk-as-sold | third-pass | HOLD | SR 170845 is whole-milk mozzarella, not documented fresh. |
| parmesan-grated-shelf-stable-as-sold | third-pass | HOLD | Foundation grated parmesan has branded inputs; shelf-stable is not documented. |
| sheep-milk-whole-as-sold | third-pass | PROPOSAL | SR 170882 is fluid sheep milk; whole fat is not documented. |
| whipping-cream-30-percent-fat-as-sold | third-pass | HOLD | Light whipping cream is not documented as 30% fat. |
| almond-flour-blanched-dry | third-pass | HOLD | Foundation 2261420 is almond flour; blanched is not documented, and no blanched almond-flour record exists. |
| buckwheat-flour-dry | third-pass | HOLD | SR 170687 is whole-groat buckwheat flour. The catalog does not choose whole-groat vs light. |
| cornmeal-enriched-dry | third-pass | HOLD | Enriched cornmeal records split yellow vs white and degermed vs bolted. The catalog does not choose. |
| rice-flour-white-dry | third-pass | HOLD | SR 169714 is white unenriched rice flour. Enrichment is not chosen by the catalog. |
| sorghum-flour-dry | third-pass | HOLD | Foundation sorghum flour records split pearled, pre-gelatinized, and organic. The catalog does not choose. |
| apple-cooked-without-added-sugar | third-pass | HOLD | Cooked apple records are peeled boiled or microwaved. Generic cooked without added sugar is not documented. |
| apple-dried-unsweetened | third-pass | HOLD | Dried apple records are sulfured. Unsulfured unsweetened dried apple is not documented. |
| apricot-dried-unsweetened | third-pass | HOLD | Dried apricot records are sulfured. Unsulfured unsweetened dried apricot is not documented. |
| date-deglet-noor-dried-unsweetened | third-pass | PROPOSAL | SR 171726 'Dates, deglet noor' is the named cultivar, but dried and unsweetened are not in the title. |
| date-medjool-dried-unsweetened | third-pass | PROPOSAL | SR 168191 'Dates, medjool' is the named cultivar, but dried and unsweetened are not in the title. |
| durian-raw | third-pass | HOLD | SR 168192 is durian raw or frozen. Raw-only is not documented. |
| fig-dried-unsweetened | third-pass | PROPOSAL | Foundation 746768 and SR 174665 'Figs, dried, uncooked' are core-complete, but unsweetened is not documented. |
| goji-berry-dried-unsweetened | third-pass | PROPOSAL | SR 173032 is dried goji berries; unsweetened is not documented. |
| grapes-concord-raw | third-pass | HOLD | No Concord grape record exists in the three pinned files. |
| jackfruit-ripe-raw | third-pass | HOLD | SR 174687 is raw jackfruit; ripe is not documented. |
| kiwifruit-gold-raw | third-pass | ACCEPT | SR Legacy 168211 "Kiwifruit, ZESPRI SunGold, raw" |
| passion-fruit-pulp-raw | third-pass | HOLD | Passion-fruit records are purple granadilla or FNDDS raw passion fruit. Pulp vs whole and purple vs yellow are unresolved. |
| peach-raw | third-pass | PROPOSAL | Foundation 325430 and SR 169928 are yellow peaches, raw. The catalog peach identity does not choose yellow over white. |
| persimmon-raw | third-pass | HOLD | Persimmon records split Japanese vs native. The catalog does not choose. |
| prune-dried-unsweetened | third-pass | PROPOSAL | SR 168162 'Plums, dried (prunes), uncooked' is core-complete; Foundation 2758978 lacks core fields. Unsweetened is not documented. |
| tamarind-pulp-raw | third-pass | HOLD | SR 167763 is raw tamarinds; pulp is not documented. |
| zante-currant-dried-unsweetened | third-pass | PROPOSAL | SR 171724 'Currants, zante, dried' documents dried Zante currants; unsweetened is not documented. |
| barley-pearled-cooked-in-water-without-added-salt | third-pass | HOLD | SR 170285 is cooked pearled barley; water-only and no added salt are not documented. |
| buckwheat-groats-cooked-in-water-without-added-salt | third-pass | HOLD | SR 170686 is roasted cooked buckwheat groats; water-only and no added salt are not documented. |
| buckwheat-groats-dry | third-pass | HOLD | Buckwheat groat records are roasted. Unroasted dry groats are not documented. |
| bulgur-cooked-in-water-without-added-salt | third-pass | HOLD | SR 170287 is cooked bulgur; water-only and no added salt are not documented. |
| corn-grits-enriched-cooked-in-water-without-added-salt | third-pass | HOLD | Enriched cooked grits without salt exist for white and yellow. The catalog does not choose color. |
| couscous-plain-cooked-in-water-without-added-salt | third-pass | HOLD | SR 169700 is cooked couscous; water-only and no added salt are not documented. |
| emmer-farro-dry | third-pass | HOLD | Foundation 2710828 is pearled farro; SR spelt is a different grain. Emmer vs pearled farro is unresolved. |
| millet-cooked-in-water-without-added-salt | third-pass | HOLD | SR 168871 is cooked millet; water-only and no added salt are not documented. |
| rice-basmati-cooked-in-water-without-added-salt | third-pass | HOLD | No basmati rice record exists in the three pinned files. |
| rice-basmati-dry | third-pass | HOLD | No basmati rice record exists in the three pinned files. |
| rice-white-short-grain-cooked-in-water-without-added-salt | third-pass | HOLD | Short-grain cooked rice records split enriched vs unenriched, and salt is not documented. |
| rice-white-short-grain-dry | third-pass | HOLD | Short-grain dry rice records split enriched vs unenriched. The catalog does not choose. |
| wheat-berries-dry | third-pass | HOLD | Wheat berry records are hard red spring, hard red winter, or hard white. The catalog does not choose. |
| wild-rice-cooked-in-water-without-added-salt | third-pass | HOLD | SR 168897 is cooked wild rice; water-only and no added salt are not documented. |
| cardamom-dry-ground-or-powdered | third-pass | HOLD | SR 170919 is cardamom spice; ground form is not documented. |
| cayenne-pepper-dry-ground-or-powdered | third-pass | HOLD | SR 170932 is red or cayenne pepper spice; ground form is not documented. |
| coriander-seed-dry-ground-or-powdered | third-pass | HOLD | SR 170922 is coriander seed, already published as whole seed. Ground form is not documented. |
| saffron-dry-ground-or-powdered | third-pass | HOLD | SR 170934 is saffron spice; ground form is not documented. |
| sage-dried | third-pass | PROPOSAL | SR 170935 is ground sage. Published dried herbs use USDA 'dried' titles; sage does not. |
| white-pepper-dry-ground-or-powdered | third-pass | HOLD | SR 170933 is white pepper spice; ground form is not documented. |
| adzuki-bean-boiled-drained-without-added-salt | third-pass | ACCEPT | SR Legacy 173728 "Beans, adzuki, mature seeds, cooked, boiled, without salt" |
| black-eyed-pea-boiled-drained-without-added-salt | third-pass | ACCEPT | SR Legacy 173759 "Cowpeas, common (blackeyes, crowder, southern), mature seeds, cooked, boiled, without salt" |
| edamame-frozen-as-sold-shelled | third-pass | HOLD | Frozen edamame records do not document shelled as-sold. |
| edamame-shelled-boiled-drained-without-added-salt | third-pass | HOLD | Cooked edamame records do not document shelled, drained, and no added salt together. |
| fava-bean-boiled-drained-without-added-salt | third-pass | ACCEPT | SR Legacy 173753 "Broadbeans (fava beans), mature seeds, cooked, boiled, without salt" |
| great-northern-bean-boiled-drained-without-added-salt | third-pass | ACCEPT | SR Legacy 175191 "Beans, great northern, mature seeds, cooked, boiled, without salt" |
| hummus-plain-as-sold | third-pass | HOLD | Foundation and SR commercial hummus records are branded. Home-prepared hummus is a different product. |
| kidney-bean-boiled-drained-without-added-salt | third-pass | ACCEPT | SR Legacy 173740 "Beans, kidney, all types, mature seeds, cooked, boiled, without salt" |
| lentil-black-boiled-drained-without-added-salt | third-pass | HOLD | Cooked lentil records are generic or red; black lentils are not documented. |
| lentil-red-boiled-drained-without-added-salt | third-pass | HOLD | SR 174284 is raw pink or red lentils. No cooked red-lentil record exists. |
| lima-bean-boiled-drained-without-added-salt | third-pass | HOLD | Lima records are immature or frozen. Mature boiled lima without salt is not documented. |
| mung-bean-boiled-drained-without-added-salt | third-pass | ACCEPT | SR Legacy 174257 "Mung beans, mature seeds, cooked, boiled, without salt" |
| navy-bean-boiled-drained-without-added-salt | third-pass | ACCEPT | SR Legacy 173746 "Beans, navy, mature seeds, cooked, boiled, without salt" |
| refried-pinto-beans-fat-free-as-sold | third-pass | HOLD | SR 172465 is canned fat-free refried beans; pinto is not documented. |
| refried-pinto-beans-traditional-as-sold | third-pass | HOLD | SR 172438 is canned traditional refried beans; pinto is not documented. |
| soybean-mature-boiled-drained-without-added-salt | third-pass | HOLD | The only cooked mature soybean record, SR 174299, is boiled with salt. |
| split-pea-green-boiled-drained-without-added-salt | third-pass | ACCEPT | SR Legacy 172429 "Peas, split, mature seeds, cooked, boiled, without salt" |
| beef-brisket-lean-and-fat-braised-drained | third-pass | HOLD | Brisket records split whole vs flat half and trim. Drained braise is not documented. |
| beef-brisket-lean-and-fat-raw | third-pass | HOLD | Raw brisket records split whole vs flat half, grade, and trim. The catalog does not choose. |
| beef-chuck-lean-and-fat-braised-drained | third-pass | HOLD | Chuck records are specific subcuts. Generic chuck braised and drained is not documented. |
| beef-chuck-lean-and-fat-raw | third-pass | HOLD | Chuck records are specific subcuts, grades, and trims. The catalog does not choose. |
| beef-flank-steak-grilled-without-added-fat | third-pass | HOLD | Flank records are broiled or choice-grade, not generic grilled without added fat. |
| beef-jerky-plain-as-sold | third-pass | HOLD | SR 167536 is chopped and formed beef jerky. FNDDS jerky is a survey composite. |
| beef-liver-cooked-without-added-fat | third-pass | HOLD | Cooked beef liver records are braised or pan-fried, not generic cooked without added fat. |
| beef-short-ribs-boneless-lean-and-fat-braised-drained | third-pass | HOLD | Short-rib records are chuck short ribs with grade and trim. Drained is not documented. |
| beef-skirt-steak-grilled-without-added-fat | third-pass | HOLD | Skirt records split inside vs outside and lean-only vs lean-and-fat. |
| beef-skirt-steak-raw | third-pass | HOLD | Raw skirt records split inside vs outside and grade. |
| beef-tenderloin-lean-grilled-without-added-fat | third-pass | HOLD | Tenderloin records are roast or select-grade, not generic grilled without added fat. |
| beef-tenderloin-lean-raw | third-pass | HOLD | Raw tenderloin records are select-grade or Foundation steak composites. |
| beef-top-round-lean-raw | third-pass | HOLD | Raw top round records are select or choice with documented trim. |
| beef-top-round-lean-roasted-without-added-fat | third-pass | HOLD | Cooked top round records are grilled, pan-fried, or broiled, not generic roasted without added fat. |
| ground-beef-70-percent-lean-30-percent-fat-pan-browned-drained-raw-formulation-70-30 | third-pass | HOLD | SR 169473 is 70/30 pan-browned crumbles; drained fat is not documented. |
| ground-beef-75-percent-lean-25-percent-fat-pan-browned-drained-raw-formulation-75-25 | third-pass | HOLD | SR 174040 is 75/25 pan-browned crumbles; drained fat is not documented. |
| ground-beef-97-percent-lean-3-percent-fat-pan-browned-drained-raw-formulation-97-3 | third-pass | HOLD | SR 174756 is 97/3 pan-browned crumbles; drained fat is not documented. |
| bacon-raw | third-pass | HOLD | SR 168277 is unprepared cured bacon. Raw as-sold cure and slice form need a formulation decision. |
| ground-pork-pan-fried-drained | third-pass | HOLD | Cooked ground pork records split lean percentage; drained is not documented. |
| ground-pork-raw | third-pass | HOLD | Raw ground pork records split 72/28, 84/16, and 96/4. The catalog does not choose. |
| ham-cooked-as-sold | third-pass | HOLD | Ham records split extra-lean, regular, water-added, and deli. The catalog does not choose. |
| pork-loin-chop-boneless-grilled-without-added-fat | third-pass | HOLD | Pork loin records are specific chops or Foundation boneless raw loin, not grilled without added fat. |
| pork-sausage-fresh-pan-fried-drained | third-pass | HOLD | Fresh pork sausage records do not document pan-fried and drained. |
| pork-shoulder-lean-and-fat-braised-drained | third-pass | HOLD | Shoulder records are picnic, Boston butt, or petite tender. Generic shoulder braised and drained is not documented. |
| pork-tenderloin-roasted-without-added-fat | third-pass | HOLD | FNDDS pork tenderloin does not document roasted without added fat. |
| salami-as-sold | third-pass | HOLD | Salami records split cooked vs dry, pork vs beef, and branded. The catalog does not choose. |
| mushroom-king-oyster-raw | third-pass | PROPOSAL | Foundation 2003599 names king oyster mushroom, but the description and inputs do not document raw. Recovery held Foundation portobello for the same raw-state gap. |
| mushroom-lion-s-mane-raw | third-pass | PROPOSAL | Foundation 1999626 names lion's mane mushroom, but the description and inputs do not document raw. |
| mushroom-shiitake-cooked-without-added-fat | third-pass | HOLD | SR 168437 is cooked shiitake without salt; cooking method and added fat are not documented. |
| chestnut-roasted | third-pass | HOLD | Roasted chestnut records split Japanese, Chinese, and European. The catalog does not choose. |
| flaxseed-whole-raw-unsalted | third-pass | PROPOSAL | SR 169414 'Seeds, flaxseed' has whole-seed portions, but raw and unsalted are not in the title. |
| hazelnut-raw-unsalted | third-pass | ACCEPT | Foundation 2515375 "Nuts, hazelnuts or filberts, raw" |
| hemp-seed-hulled-raw-unsalted | third-pass | PROPOSAL | SR 170148 documents hulled hemp seed; raw and unsalted are not in the title. |
| peanut-butter-salted-and-sweetened-as-sold | third-pass | HOLD | Peanut butter records document salt or creamy style, not salted and sweetened together. |
| pecan-raw-unsalted | third-pass | ACCEPT | Foundation 2346395 "Nuts, pecans, halves, raw" |
| poppy-seed-raw-unsalted | third-pass | PROPOSAL | SR 171330 'Spices, poppy seed' is the spice form; raw and unsalted are not documented. |
| sunflower-seed-butter-unsweetened-as-sold | third-pass | HOLD | Sunflower seed butter records document salt, not unsweetened. |
| walnut-black-raw-unsalted | third-pass | HOLD | SR 170186 is dried black walnuts, not raw. |
| walnut-english-raw-unsalted | third-pass | ACCEPT | Foundation 2346394 "Nuts, walnuts, English, halves, raw" |
| watermelon-seed-hulled-raw-unsalted | third-pass | PROPOSAL | SR 169407 documents hulled watermelon seed kernels; raw and unsalted are not in the title. |
| avocado-oil-refined-as-sold | third-pass | HOLD | SR 173573 is avocado oil; refined is not documented. |
| flaxseed-oil-as-sold | third-pass | ACCEPT | SR Legacy 167702 "Oil, flaxseed, cold pressed" |
| olive-oil-refined-as-sold | third-pass | HOLD | SR 171413 is olive salad or cooking oil; refined is not documented. Extra-light Foundation oil lacks core fields. |
| sesame-oil-untoasted-as-sold | third-pass | HOLD | SR 171016 is sesame salad or cooking oil; untoasted is not documented. |
| ground-bison-cooked-without-added-fat | third-pass | HOLD | Foundation and SR ground bison records are raw. No cooked ground bison record documents without added fat. |
| ground-lamb-cooked-without-added-fat | third-pass | HOLD | SR 172544 is broiled ground lamb; without added fat is not documented. |
| lamb-leg-lean-cooked-without-added-fat | third-pass | HOLD | Lamb leg records are choice, trimmed, and roasted shank or sirloin. Generic lean cooked without added fat is not documented. |
| lamb-leg-lean-raw | third-pass | HOLD | Raw lamb leg records are choice with documented trim. |
| lamb-shoulder-lean-and-fat-cooked-without-added-fat | third-pass | HOLD | Lamb shoulder records are choice with documented trim and method. |
| veal-cutlet-lean-cooked-without-added-fat | third-pass | HOLD | No veal cutlet record documents lean cooked without added fat. |
| venison-lean-raw | third-pass | HOLD | Venison records are ground, loin, or generic deer. Lean raw venison is not documented. |
| egg-noodles-cooked-drained-without-added-salt | third-pass | HOLD | Cooked egg-noodle records split enriched vs unenriched and with vs without salt. Drained is not documented. |
| egg-noodles-dry | third-pass | HOLD | Dry egg noodles split enriched vs unenriched. The catalog does not choose. |
| egg-roll-wrappers-as-sold | third-pass | HOLD | SR 172802 combines wonton wrappers and egg roll wrappers. |
| pasta-rice-corn-blend-gluten-free-cooked-drained-without-added-salt | third-pass | HOLD | Gluten-free pasta records are corn or rice, not a rice-corn blend. |
| pasta-whole-wheat-cooked-drained-without-added-salt | third-pass | HOLD | SR 168910 is cooked whole-wheat pasta; drained and no added salt are not documented. |
| rice-noodles-cooked-drained-without-added-salt | third-pass | HOLD | SR 168914 is cooked rice noodles; drained and no added salt are not documented. |
| soba-noodles-wheat-buckwheat-blend-cooked-drained-without-added-salt | third-pass | HOLD | SR 168907 is cooked soba; wheat-buckwheat blend, drained, and no added salt are not documented. |
| soba-noodles-wheat-buckwheat-blend-dry | third-pass | HOLD | SR 168906 is dry soba; wheat-buckwheat blend is not documented. |
| wonton-wrappers-as-sold | third-pass | HOLD | SR 172802 combines wonton wrappers and egg roll wrappers. |
| chicken-breast-deli-sliced-as-sold | third-pass | HOLD | No deli-sliced chicken breast record exists in the three pinned files. |
| chicken-drumstick-meat-and-skin-roasted-without-added-fat | third-pass | HOLD | SR 173612 is roasted drumstick meat and skin; without added fat is not documented. |
| chicken-thigh-meat-and-skin-roasted-without-added-fat | third-pass | HOLD | SR 173625 is roasted thigh meat and skin; without added fat is not documented. |
| chicken-wing-meat-and-skin-roasted-without-added-fat | third-pass | HOLD | SR 173630 is roasted wing meat and skin; without added fat is not documented. |
| duck-breast-meat-and-skin-roasted-without-added-fat | third-pass | HOLD | SR 171510 is roasted duck breast meat and skin; without added fat is not documented. |
| duck-leg-meat-and-skin-roasted-without-added-fat | third-pass | HOLD | SR 171112 is roasted duck leg meat and skin; without added fat is not documented. |
| goose-meat-and-skin-roasted-without-added-fat | third-pass | HOLD | SR 172412 is roasted goose meat and skin; without added fat is not documented. |
| ground-turkey-85-percent-lean-15-percent-fat-pan-browned-drained-raw-formulation-85-15 | third-pass | HOLD | Ground turkey records are 93/7, fat-free, or unspecified. 85/15 pan-browned drained is not documented. |
| catfish-cooked-dry-heat-without-added-fat | third-pass | HOLD | Catfish dry-heat records split wild vs farmed channel catfish. The catalog does not choose. |
| catfish-raw | third-pass | HOLD | Raw catfish records split wild vs farmed. The catalog does not choose. |
| cod-atlantic-cooked-dry-heat-without-added-fat | third-pass | ACCEPT | SR Legacy 171956 "Fish, cod, Atlantic, cooked, dry heat" |
| haddock-cooked-dry-heat-without-added-fat | third-pass | ACCEPT | SR Legacy 174198 "Fish, haddock, cooked, dry heat" |
| halibut-cooked-dry-heat-without-added-fat | third-pass | ACCEPT | SR Legacy 174201 "Fish, halibut, Atlantic and Pacific, cooked, dry heat" |
| mackerel-atlantic-cooked-dry-heat-without-added-fat | third-pass | ACCEPT | SR Legacy 175120 "Fish, mackerel, Atlantic, cooked, dry heat" |
| mahi-mahi-cooked-dry-heat-without-added-fat | third-pass | ACCEPT | SR Legacy 171992 "Fish, mahimahi, cooked, dry heat" |
| oyster-cooked-moist-heat | third-pass | HOLD | Oyster moist-heat records split eastern wild vs Pacific. The catalog does not choose. |
| oyster-raw | third-pass | HOLD | Raw oyster records split eastern wild, eastern farmed, and Pacific. |
| pollock-cooked-dry-heat-without-added-fat | third-pass | HOLD | Pollock dry-heat records split Alaska vs Atlantic. |
| pollock-raw | third-pass | HOLD | Raw pollock records split Alaska vs Atlantic, and Foundation pollock is unspecified. |
| salmon-smoked-as-sold | third-pass | HOLD | FNDDS 2706292 is smoked salmon; species and process are not documented. |
| sea-bass-cooked-dry-heat-without-added-fat | third-pass | ACCEPT | SR Legacy 173694 "Fish, sea bass, mixed species, cooked, dry heat" |
| swordfish-cooked-dry-heat-without-added-fat | third-pass | ACCEPT | SR Legacy 173704 "Fish, swordfish, cooked, dry heat" |
| tilapia-cooked-dry-heat-without-added-fat | third-pass | ACCEPT | SR Legacy 175177 "Fish, tilapia, cooked, dry heat" |
| tuna-albacore-canned-oil-packed-drained | third-pass | ACCEPT | SR Legacy 175157 "Fish, tuna, white, canned in oil, drained solids" |
| tuna-yellowfin-cooked-dry-heat-without-added-fat | third-pass | ACCEPT | SR Legacy 172006 "Fish, tuna, yellowfin, fresh, cooked, dry heat" |
| beef-broth-no-added-salt-ready-to-use | third-pass | HOLD | Ready-to-serve beef broth records do not document no added salt. Reduced-sodium is a different product. |
| molasses-unsulfured-as-sold | third-pass | HOLD | SR 168820 is generic molasses; unsulfured is not documented. |
| sugar-dark-brown-as-sold | third-pass | HOLD | SR 168833 is generic brown sugar; dark vs light is not documented. |
| sugar-light-brown-as-sold | third-pass | HOLD | SR 168833 is generic brown sugar; dark vs light is not documented. |
| brussels-sprouts-frozen-as-sold-no-added-salt | third-pass | HOLD | SR 169972 is frozen unprepared Brussels sprouts; no added salt is not documented. |
| butternut-squash-cooked-without-added-fat | third-pass | HOLD | Cooked butternut records are baked or boiled, with or without salt. Generic cooked without added fat is not documented. |
| radish-red-raw | third-pass | ACCEPT | Foundation 2747665 "Radishes, red, raw" |
| scallion-dark-green-tops-raw | third-pass | HOLD | Scallion records include tops and bulb. Dark green tops only are not documented. |
| spaghetti-squash-cooked-without-added-fat | third-pass | HOLD | FNDDS 2710001 is cooked spaghetti squash; without added fat is not documented. |
| taro-cooked-without-added-fat | third-pass | HOLD | SR 168486 is cooked taro without salt; without added fat is not documented. |
| tomato-crushed-canned-with-salt | third-pass | HOLD | Canned crushed tomato records do not document added salt. |
| tomato-diced-canned-with-salt | third-pass | HOLD | Canned diced tomato records do not document added salt. |
| yellow-summer-squash-raw | third-pass | ACCEPT | Foundation 2685569 "Squash, summer, yellow, includes skin, raw" |

## Checksums

- Foundation archive `dd414cc9…c579`, extracted `990e7731…58a1`
- SR Legacy archive `0fe8ae48…38ef`, extracted `70d4235a…0129`
- FNDDS archive `dfb06ae7…f3eb`, extracted `surveyDownload.json` `2e7eb9fd…b808`

Record counts: Foundation 424, SR Legacy 7,793, FNDDS 5,432.

