# Unresolved-220 refined audit (#63)

This pass applies the evidence-backed rubric refinement from the [rubric-refinement policy audit](rubric-refinement-policy-audit.md) to the remaining **220 unresolved generic catalog ids**. The catalog on `main` is 594 profiles after PR #270 (+38) and PR #271 (+49). The 220 ids are the FNDDS dry-run remainder after the six FNDDS imports and the cooked mung-bean noodle import.

Every id was searched against the three pinned USDA bulk files: Foundation 2026-10-29, SR Legacy 2018-04, and FNDDS 2021-2023. The official public zips were downloaded outside the checkout. All six SHA-256 hashes matched `scripts/nutrition/researchConfig.ts`:

| File | SHA-256 |
| --- | --- |
| Foundation archive | `dd414cc9f1a132626bad354ef6655972c78b44aff14f16114dc899708663c579` |
| Foundation extracted JSON | `990e7731dcec30cecbbb212896a0fe4333f38c65ce7f525e2b679f0dc27658a1` |
| SR Legacy archive | `0fe8ae486a2c8eb42cb96413f058deb51863a46c8fb8eeb4b1fb45006dd338ef` |
| SR Legacy extracted JSON | `70d4235ae3a2bdf48a7b9eaa1286a83fa67b6f3270436c9ce8b008213f500129` |
| FNDDS archive | `dfb06ae7ddc397ccd570b91c14b75438ab2ba39f64f22d321f61d4a52a77f3eb` |
| FNDDS extracted `surveyDownload.json` | `2e7eb9fda92adf1d4d784dba5eaa3a7fd4418cd86ccff383c7c9294d79e9b808` |

No FDC API, no API key, no Drive fetch, no production write, and no write-flag flip. The 123 branded items were not reviewed. Both write flags stay false. Nutrient values below are per 100 g from the pinned files. Clear matches are imported in the [unresolved-220 import report](population-batch-unresolved-220-import.md). Reviewer of record: `grok-63-unresolved-220`.

Related: [rubric-refinement policy audit](rubric-refinement-policy-audit.md) · [rubric-refinement import](population-batch-rubric-refinement-import.md) · [FNDDS dry-run](fndds-2021-2023-dry-run.md) · [recovery import](population-batch-recovery-import.md) · [research pipeline](research-pipeline.md)

## Review rule

The documented-attributes rubric James adopted in issue #215 on 2026-11-10 stays in force. A missing title word may be accepted only when **USDA standard preparation methodology and the parsed nutrient values confirm that word with zero contradiction**.

Accept a pinned record only when all of the following hold:

- The named identity, form, and formulation match the catalog target, or USDA naming taxonomy distinguishes the neighbors.
- Energy, protein, carbohydrate, total fat, and sodium are present after parse.
- Any missing title word is confirmed by USDA methodology and by the parsed values, with no contradiction.

Safety guards stay strict:

- Never accept a superclass or neighbor standing in for the named identity.
- Never accept a branded SKU standing in for a generic profile.
- Never accept an added-salt record for an unsalted target.
- Never accept a wrong fat percentage.
- Never accept an ambiguous cultivar or enrichment split where nutrients materially diverge.
- Never accept a record missing core nutrients.

## Outcome

| Pool | Reviewed | Accept | Keep unresolved |
| --- | ---: | ---: | ---: |
| Remaining unresolved generic ids | 220 | 3 | 217 |

The three accepts are named records that earlier passes missed or held on a title-literal reading. The refined rule does not reopen Q-010, Q-015, recovery, or PR #271 mapped-input holds.

## Accepted matches (3)

| Manifest id | Source | FDC ID | Description | Key values | Rationale |
| --- | --- | ---: | --- | --- | --- |
| chicken-egg-white-cooked-without-added-fat | FNDDS 2024-10-31 | 2707170 | Egg, white, cooked, no added fat | E 52; P 10.7; C 2.35; F 0.0; Na 281; inputs egg white + salt | Named cooked egg white with no added fat. Fat 0.0 g confirms no added fat. Raw egg white sodium is 166 mg; the cooked recipe adds salt, and the catalog state does not require unsalted. The FNDDS dry-run cited the pooled omelet/scrambled/fried record 2707289 and missed this generic cooked record. Foundation 747997 is raw egg white. |
| pork-sausage-fresh-raw | SR 2018-04 | 172934 | Pork sausage, link/patty, unprepared | E 288; P 15.4; C 0.93; F 24.8; Na 739 | Named unprepared pork sausage is the raw as-sold fresh sausage. Reduced-fat unprepared 171635 is a different formulation and is unused. Pan-fried 174578 and FNDDS 2706191 are cooked. Recovery searched cooked or branded sausage records and missed this unprepared record. |
| snow-pea-raw | FNDDS 2024-10-31 | 2709806 | Snowpeas, raw | E 42; P 2.8; C 7.55; F 0.2; Na 4; input Peas, edible-podded, raw; portion `1 snow pea` 3 g | Named raw snowpeas. Recovery held SR 170010 because edible-podded peas were treated as a superclass of snow and snap peas. The recovery cure was a snow-pea-specific record. FNDDS now names Snowpeas, raw, and the household portion is one snow pea. Mapping from edible-podded is disclosed. Sugar snap pea still has no named record and stays unresolved. The FNDDS dry-run searched `snow pea` and missed `Snowpeas`. |

All three records have energy, protein, carbohydrate, total fat, and sodium after parse. None is a branded SKU.

## Keep unresolved: grouped cure paths (217)

These ids have no reviewed match entry. They stay unpublished and are explicit blocked work.

### FNDDS mapped-input or superclass proposals kept held (11)

PR #271 already kept these held. This pass re-searched them and found no new independent profile.

| Manifest id | Evidence | Why it stays unresolved |
| --- | --- | --- |
| apple-cider-nonalcoholic-ready-to-drink | FNDDS 2709319 Apple cider; input apple juice | Catalog keeps cider distinct from apple juice. Profile is mapped from apple juice. |
| salsa-red-as-sold | FNDDS 2709738 Salsa, red; input ready-to-serve salsa | Named red salsa, but the profile is the branded composite A1 held. |
| chocolate-chips-semisweet-as-sold | FNDDS 2710333 Chocolate chips; input semisweet chocolate candy | Chip formulation is not independently documented. |
| beetroot-juice-ready-to-drink | FNDDS 2709682 Beet juice; canned beets + water | Recipe from canned beets, not a juice-product record. |
| cola-diet-ready-to-drink | FNDDS 2710542 diet cola; input cola or pepper-type | Input is still the cola-or-pepper category. |
| sourdough-bread-wheat-as-sold | FNDDS 2707646 Bread, sour dough; input french or vienna | Wheat is not documented. |
| milk-lactose-free-2-percent-as-sold | FNDDS 2705391; input regular 2% milk | Named lactose-free milk, mapped from regular milk. |
| milk-lactose-free-nonfat-as-sold | FNDDS 2705390; input regular nonfat milk | Same mapped-input gap. |
| milk-lactose-free-whole-as-sold | FNDDS 2705392; input regular whole milk | Same mapped-input gap. |
| dragon-fruit-raw | FNDDS 2709234 Dragon fruit; input Fruit, NFS | Superclass cannot stand in for the named identity. |
| prosciutto-as-sold | FNDDS 2705879 Ham, prosciutto; input country ham | Neighbor cannot stand in for the named identity. |

### Q-010, Q-015, and A-lane standing holds (18)

| Manifest id | Evidence | Why it stays unresolved |
| --- | --- | --- |
| tamari-regular-as-sold | SR 174278 tamari; Na 5590 mg | Regular-sodium tamari is not established. No reduced-sodium tamari sibling. |
| tamari-reduced-sodium-as-sold | low-sodium shoyu | Low-sodium shoyu is a different product. |
| greek-yogurt-plain-2-percent-fat-as-sold | SR 170903 lowfat; fat 1.92 g | Q-010: lowfat is a range, not 2%. |
| greek-yogurt-plain-5-percent-fat-as-sold | SR 171304 fat 5.0 g; Foundation 2259794 fat 4.39 g | Neither source says 5%, and the two sources diverge on fat. |
| goat-cheese-soft-chevre-as-sold | SR 173435 soft type; fat 21.1 g | Soft type does not establish fresh chèvre. Semisoft 173433 is a different product. |
| vinegar-champagne-liquid-as-sold | generic vinegar / cider vinegar | No champagne vinegar record. |
| vinegar-rice-seasoned-liquid-as-sold | generic vinegar | No seasoned rice vinegar record. |
| vinegar-sherry-liquid-as-sold | generic vinegar | No sherry vinegar record. |
| chicken-egg-scrambled-cooked-without-added-fat | SR 172187 scrambled, Na 145, fat 11.0; FNDDS 2707205 no added fat but includes salt and pools omelet | No-added-fat scrambled egg is not documented. |
| oat-flour-dry | Foundation 2261421 whole grain; SR 169741 partially debranned | Q-015 milling split. Nutrients diverge (fat 6.31 g vs 9.12 g). |
| wheat-flour-all-purpose-enriched-dry | Foundation/SR bleached and unbleached enriched flours | Q-015 bleaching split. Foundation bleached and unbleached also diverge on protein and carbohydrate. |
| banana-ripe-raw | Foundation 1105314 ripe and slightly ripe | Q-015 ripeness composite. Overripe 1105073 is a different stage. |
| banana-pureed-unsweetened | SR 167732 babyfood banana | Infant-food formulation, not unsweetened banana purée. |
| passion-fruit-pulp-pureed-unsweetened | SR 169108 raw purple fruit; juice records | Raw fruit and juice are not puréed pulp. |
| pineapple-canned-in-heavy-syrup-drained | SR 169944 heavy syrup solids and liquids; SR 167767 juice pack drained | Neither record matches both heavy syrup and drained. |
| mango-dried-unsweetened | SR 169091 dried, sweetened | Only sweetened dried mango exists. |
| mango-frozen-unsweetened | FNDDS frozen mango mapped from raw | No unsweetened frozen mango record. |
| mango-pureed-unsweetened | mango nectar; babyfood mango with tapioca | Different products. |

### Truly absent from Foundation, SR Legacy, and FNDDS (79)

No named record exists in the three pinned files. Neighbor foods, mixed dishes, or branded SKUs are not substitutes.

`panko-breadcrumbs-as-sold`, `cacao-nibs-as-sold`, `ginger-beer-nonalcoholic-ready-to-drink`, `pear-juice-100-percent-ready-to-drink`, `allulose-crystalline-as-sold`, `aromatic-bitters-ready-to-drink`, `beer-stout-ready-to-drink`, `butter-browned-retained-fat-and-milk-solids`, `dashi-kombu-and-bonito-unsalted-ready-to-use`, `erythritol-as-sold`, `matcha-powder-dry`, `paprika-smoked-dry-ground-or-powdered`, `rice-jasmine-cooked-in-water-without-added-salt`, `rice-jasmine-dry`, `sugar-dark-muscovado-as-sold`, `vermouth-dry-ready-to-drink`, `vermouth-sweet-ready-to-drink`, `aioli-as-sold`, `apple-butter-unsweetened-as-sold`, `coconut-aminos-as-sold`, `curry-paste-thai-green-as-sold`, `curry-paste-thai-red-as-sold`, `doubanjiang-as-sold`, `gochujang-as-sold`, `sambal-oelek-as-sold`, `soy-sauce-dark-chinese-style-as-sold`, `halloumi-as-sold`, `labneh-plain-whole-milk-as-sold`, `manchego-as-sold`, `mascarpone-as-sold`, `skyr-plain-nonfat-as-sold`, `goldenberry-raw`, `freekeh-dry`, `rice-arborio-dry`, `almond-extract-as-sold`, `chinese-five-spice-dry-ground-or-powdered`, `curry-leaves-fresh`, `garam-masala-dry-ground-or-powdered`, `gochugaru-dried`, `italian-herb-seasoning-dry-ground-or-powdered`, `shiso-fresh`, `sumac-dry-ground-or-powdered`, `za-atar-dry-ground-or-powdered`, `seitan-plain-as-sold`, `pancetta-as-sold`, `mushroom-porcini-dried`, `truffle-black-raw`, `truffle-white-raw`, `duck-fat-as-sold`, `shirataki-noodles-ready-to-eat-drained`, `udon-noodles-cooked-drained-without-added-salt`, `dulse-dried`, `kelp-noodles-ready-to-eat-drained`, `sea-lettuce-dried`, `chicken-bone-broth-ready-to-use`, `dashi-granules-concentrated-dry`, `vegetable-bouillon-concentrated-dry`, `date-syrup-as-sold`, `dextrose-as-sold`, `glycerol-food-grade-as-sold`, `invert-sugar-syrup-as-sold`, `isomalt-as-sold`, `lactitol-as-sold`, `lactose-as-sold`, `maltitol-as-sold`, `maltose-as-sold`, `mannitol-as-sold`, `rice-syrup-as-sold`, `sorbitol-as-sold`, `sugar-coconut-as-sold`, `sugar-demerara-as-sold`, `sugar-light-muscovado-as-sold`, `xylitol-as-sold`, `anaheim-pepper-raw`, `habanero-pepper-raw`, `romanesco-raw`, `shishito-pepper-raw`, `delicata-squash-raw`, `kabocha-squash-raw`.

Cure: a named USDA record, or a manufacturer label where the catalog identity is formulation-specific.

### Needs a branded or manufacturer label (14)

A generic USDA commodity is absent, and the only nearby records are branded, restaurant, or formulation-specific.

| Manifest id | Nearby record | Why it stays unresolved |
| --- | --- | --- |
| mustard-dijon-as-sold | yellow prepared mustard | Dijon is not yellow mustard. |
| mustard-whole-grain-as-sold | yellow prepared mustard | Whole-grain mustard is not yellow mustard. |
| hot-sauce-vinegar-based-as-sold | FNDDS hot pepper sauce; input TABASCO | Branded SKU cannot stand in for a generic profile. |
| kefir-plain-whole-milk-as-sold | FNDDS kefir; LIFEWAY lowfat strawberry/plain | Branded, lowfat, and half strawberry. |
| nutritional-yeast-fortified-as-sold | baker's yeast; yeast extract spread | Nutritional yeast is absent. Fortification is undocumented. |
| nutritional-yeast-unfortified-as-sold | baker's yeast; yeast extract spread | Nutritional yeast is absent. |
| olive-kalamata-brined-drained | ripe, green, and stuffed olives | No Kalamata record. |
| chili-garlic-sauce-as-sold | tomato chili sauce; generic garlic sauce | Different products. |
| sweet-chili-sauce-as-sold | tomato chili sauce | Different product. |
| doenjang-as-sold | generic miso | Miso is not doenjang. |
| tahini-dressing-as-sold | tahini / sesame butter | Paste is not dressing. |
| peanut-butter-unsalted-no-added-sugar-as-sold | SR 172470 without salt; sugars 10.5 g | Unsalted is documented. No added sugar is not. |
| sesame-oil-toasted-as-sold | SR 171016 salad or cooking sesame oil | Toasting is not documented. |
| water-purified-ready-to-drink | tap and bottled water | Purification is not documented. |

### Needs an explicit formulation, recipe, or composite policy (22)

| Manifest id | Evidence | Why it stays unresolved |
| --- | --- | --- |
| miso-red-as-sold | SR 172442 Miso | Generic miso does not document red. |
| miso-white-as-sold | SR 172442 Miso | Generic miso does not document white. |
| jam-strawberry-as-sold | generic jam | Strawberry is not documented. |
| tomato-paste-with-salt-as-sold | no-salt-added tomato paste is published | No salted tomato paste record. |
| vinegar-rice-unseasoned-liquid-as-sold | generic vinegar | Rice vinegar is not documented. |
| vinegar-white-wine-liquid-as-sold | cider vinegar; white wine | Neither is white wine vinegar. |
| light-cream-20-percent-fat-as-sold | SR 170857 light cream; fat 19.1 g | Wrong fat percentage for the 20% catalog target. |
| milk-powder-whole-as-sold | SR 170876 with vitamin D; SR 173454 without vitamin D | Fortification split. Catalog does not choose. |
| chicken-egg-white-pasteurized-liquid | frozen pasteurized egg white | Frozen is a different state. |
| chicken-egg-whole-pasteurized-liquid | frozen pasteurized whole egg | Frozen is a different state. |
| potato-starch-dry | potato flour; gluten-free rolls that include potato starch | No potato starch commodity record. |
| tapioca-starch-dry | tapioca pearls | Pearls are not tapioca starch. |
| white-sandwich-bread-enriched-as-sold | SR 174924 / Foundation 2758993 white bread | Enrichment is not documented. |
| kombucha-plain-ready-to-drink | FNDDS kombucha; tea + sugar recipe | Sweetened tea recipe, not plain kombucha. |
| oatmeal-rolled-oats-cooked-in-water-without-added-salt | SR 173905 regular and quick, cooked without salt; Na 4 mg vs with-salt 71 mg | Published dry rolled oats are old-fashioned only (Q-018). The cooked record is regular and quick, not old-fashioned rolled. |
| oatmeal-steel-cut-oats-cooked-in-water-without-added-salt | Foundation 2346397 steel cut, dry | Only dry steel-cut oats exist. |
| polenta-cooked-in-water-without-added-salt | cornmeal; FNDDS cornmeal mush includes salt | Dry cornmeal and salted mush are not cooked unsalted polenta. |
| emmer-farro-cooked-in-water-without-added-salt | Foundation 2710828 farro, pearled, dry; SR 169746 cooked spelt | Dry farro and cooked spelt are different identities or states. |
| paprika-sweet-dry-ground-or-powdered | SR 171329 paprika | Sweet versus hot is not documented. |
| mint-dried | SR 172239 spearmint, dried | Catalog does not choose spearmint versus peppermint. |
| mint-fresh | SR 173475 spearmint; SR 173474 peppermint | Catalog does not choose the species. |
| redcurrant-raw | SR 173964 red and white currants, raw | Red and white are pooled. |

### Wrong state, drain, salt, fat, or cooking method (40)

| Manifest id | Evidence | Why it stays unresolved |
| --- | --- | --- |
| cheese-tortellini-cooked-drained-without-added-salt | as-purchased / FNDDS no-sauce tortellini | Not documented cooked, drained, and unsalted. |
| chicken-breast-skinless-poached-without-added-salt | roasted or fried breast records | No poached skinless breast record. |
| chicken-broth-no-added-salt-ready-to-use | canned and ready-to-serve chicken broth | No-added-salt broth is not documented. |
| salmon-pink-with-bones-canned-water-packed-drained | canned salmon without bones | Bones are not documented. |
| shrimp-peeled-cooked-moist-heat | cooked shrimp records | Peeling and unsalted moist heat are not both documented. |
| trout-steelhead-raw | Alaska Native dried or canned steelhead | No raw steelhead fillet record. |
| trout-steelhead-cooked-dry-heat-without-added-fat | mixed trout dry heat; steelhead canned | No steelhead dry-heat record. |
| bacon-pan-fried-drained | SR 168322 pan-fried | Pan-fried is documented. Drained is not. |
| chorizo-mexican-style-raw | SR 173859 raw pork chorizo | Mexican-style raw identity is not documented. |
| chorizo-mexican-style-pan-fried-drained | cooked pan-fried chorizo | Mexican-style and drained are not documented. |
| pork-belly-roasted-without-added-fat | raw belly; FNDDS belly is a salted rib composite | No roasted belly without added fat. |
| pork-sparerib-meat-boneless-raw | bone-in sparerib records | Boneless meat is not documented. |
| pork-sparerib-meat-boneless-roasted-without-added-fat | bone-in sparerib records | No boneless roasted sparerib record. |
| goat-lean-raw | goat records that do not document lean | Lean is not documented. |
| goat-lean-cooked-without-added-fat | cooked goat records | Lean and no added fat are not documented. |
| rabbit-lean-raw | rabbit records that do not document lean | Lean is not documented. |
| rabbit-lean-cooked-without-added-fat | cooked rabbit records | Lean and no added fat are not documented. |
| venison-lean-cooked-without-added-fat | cooked venison records | Lean and no added fat are not documented. |
| cheese-ravioli-cooked-drained-without-added-salt | as-purchased / FNDDS ravioli with salt | Cooked drained unsalted ravioli is not documented. |
| pasta-rice-corn-blend-gluten-free-dry | cooked gluten-free pasta | Dry blend is not documented. |
| potato-gnocchi-cooked-drained-without-added-salt | FNDDS gnocchi with salt, milk, and butter | Salt and fat are added. |
| ramen-noodles-plain-without-seasoning-dry | seasoned ramen soup | No plain unseasoned dry ramen record. |
| duck-breast-meat-and-skin-raw | SR 172408 domestic duck meat and skin, raw; roasted breast is published | Raw breast with skin is not named. Whole-duck raw cannot stand in. |
| duck-leg-meat-and-skin-raw | same whole-duck raw record | Raw leg with skin is not named. |
| quail-meat-and-skin-roasted-without-added-fat | SR 169902 cooked, total edible; raw meat and skin 172418 | Roasted meat and skin is not documented. |
| lobster-meat-cooked-moist-heat | SR northern and spiny cooked | Catalog names no species. |
| lobster-meat-raw | SR northern and spiny raw; Foundation frozen tail | Catalog names no species or form. |
| mussel-meat-cooked-moist-heat | SR 174217 blue mussel, cooked moist heat | Only blue mussel is documented. |
| mussel-meat-raw | SR 174216 blue mussel, raw | Only blue mussel is documented. |
| squid-cooked-moist-heat | raw squid; fried squid; Foundation frozen tubes | Moist-heat cooked squid is absent. |
| kombu-dried | SR 168457 kelp, raw | Raw kelp is not dried kombu. |
| kombu-rehydrated-drained | SR 168457 kelp, raw | Raw kelp is not rehydrated kombu. |
| nori-dried | SR 168458 laver, raw | Raw laver is not dried nori. |
| wakame-dried | SR 170496 wakame, raw | Only raw wakame exists. |
| vegetable-broth-no-added-salt-ready-to-use | ready-to-serve vegetable broth | No-added-salt broth is not documented. |
| artichoke-heart-canned-drained | cooked globe artichoke | No canned drained heart record. |
| artichoke-heart-oil-packed-drained | cooked globe artichoke | No oil-packed heart record. |
| beetroot-pickled-drained | SR 170480 pickled, solids and liquids | Not drained. |
| cassava-cooked-without-added-fat | SR 169985 raw; FNDDS 2709564 cooked with salt and fat | Cooked cassava includes added fat and salt. |
| water-chestnut-canned-drained | SR 170067 canned, solids and liquids | Not drained. |

### Neighbor, species, cultivar, or form split (33)

| Manifest id | Evidence | Why it stays unresolved |
| --- | --- | --- |
| beer-india-pale-ale-ready-to-drink | generic beer | IPA is not documented. |
| elderflower-liqueur-ready-to-drink | generic liqueur | Elderflower is not documented. |
| maraschino-liqueur-ready-to-drink | maraschino cherries; generic liqueur | Neither is maraschino liqueur. |
| orange-liqueur-ready-to-drink | generic liqueur | Orange liqueur is not documented. |
| tonic-water-diet-ready-to-drink | regular tonic water | Diet tonic is absent. |
| wine-port-ready-to-drink | dessert wine, sweet or dry | Port is not named. Dessert wine is a superclass. |
| wine-sparkling-brut-ready-to-drink | sparkling wine | Brut is not documented. |
| pepper-jack-as-sold | Monterey jack | Monterey is not pepper jack. |
| elderberry-cooked-without-added-sugar | SR 171727 elderberries, raw | Only raw elderberry exists. |
| mangosteen-raw | canned syrup-pack mangosteen | Raw mangosteen is absent. |
| peach-canned-in-juice-drained | juice-pack peach, solids and liquids | Not drained. |
| pear-canned-in-juice-drained | canned pear, solids and liquids | Not drained. |
| quince-cooked-without-added-sugar | SR 168163 quinces, raw | Only raw quince exists. |
| rambutan-raw | canned syrup-pack rambutan | Raw rambutan is absent. |
| rhubarb-cooked-without-added-sugar | raw rhubarb; frozen cooked with sugar | No cooked unsweetened rhubarb record. |
| chili-flakes-dried | cayenne; chili powder | Different spice products. |
| mustard-brown-whole-dried-seed | ground mustard seed | Whole brown seed is absent. |
| mustard-yellow-whole-dried-seed | ground mustard seed | Whole yellow seed is absent. |
| oregano-fresh | dried oregano | Only dried oregano exists. |
| sage-fresh | dried sage | Only dried sage exists. Published dried sage is a different state. |
| star-anise-dry-ground-or-powdered | anise seed | Anise seed is not star anise. |
| tarragon-fresh | dried tarragon | Only dried tarragon exists. |
| vanilla-bean-dried | vanilla extract | Extract is not the dried bean. |
| cannellini-bean-boiled-drained-without-added-salt | Foundation dry and canned sodium-added cannellini; SR 175203 white beans, boiled, without salt | No boiled unsalted cannellini record. White beans are a superclass of cannellini, navy, and great northern. |
| lentil-black-dry | generic lentils | Black lentils are separately named. |
| lupini-beans-brined-and-drained-as-sold | raw and boiled lupins | No brined lupini record. |
| mushroom-wood-ear-dried | dried cloud ears; raw Jew's ear | Dried wood ear is not documented. |
| ground-turkey-99-percent-lean-1-percent-fat-raw-raw-formulation-99-1 | 93/7 ground turkey | No 99/1 record. |
| ground-turkey-99-percent-lean-1-percent-fat-pan-browned-drained-raw-formulation-99-1 | cooked 93/7 turkey | No 99/1 record. |
| escarole-raw | SR 168413 cooked escarole; published endive-raw is SR 168412 | Only cooked escarole exists. Endive is a different published identity. |
| sugar-snap-pea-raw | SR 170010 edible-podded; no snap-pea name | No snap-pea-specific record. |
| sweet-potato-purple-flesh-raw | orange-flesh sweet potato | Purple flesh is not documented. |
| turmeric-root-raw | ground turmeric | Ground spice is not the raw root. |

## Search misses corrected in this pass

- FNDDS 2709806 `Snowpeas, raw` was missed because earlier searches used `snow pea`.
- FNDDS 2707170 `Egg, white, cooked, no added fat` was missed because the dry-run cited the pooled omelet record.
- SR 172934 `Pork sausage, link/patty, unprepared` was missed because earlier searches cited cooked or branded sausage records.

## What this pass does not change

The 147 remaining held items, the two import holds, the Q-018 and third-pass rejects, and the 123 branded items were not reopened. Identity guards stay in place.
