# FNDDS 2021-2023 dry-run (#63, unresolved generic pool)

This dry run searches the remaining **227 unresolved generic ids** against the pinned USDA FNDDS 2021-2023 bulk file. The catalog on `main` is 501 profiles after the recovery import (PR #268). The 2026-12-23 audit asked to pin FNDDS and dry-run the still-unresolved generic items, starting with challah and sourdough. Named FNDDS records exist for both: **2707624 Bread, egg, Challah** and **2707646 Bread, sour dough**.

Matching used the documented-attributes rubric James adopted in issue #215 on 2026-11-10: material food-class attributes supported by the record or by USDA naming taxonomy, with no contradiction. Identity guards stayed in place: no superclass or neighbor standing in for the named identity, no branded SKU standing in for a generic profile, and raw/cooked, drained, and fat/sodium distinctions kept. Where an FNDDS profile is derived from a recipe or from a single mapped SR/Foundation input, that derivation is noted. Borderline matches stay proposals in this report. Only clear matches are imported; see the [FNDDS import report](population-batch-fndds-import.md).

Public $0 bulk download only. No FDC API, no API key, no Drive, no paid service, no production write, and no write-flag flip. The 233 adjudication-held items and the 123 non-USDA-first items were not imported. Both write flags stay false.

Related: [recovery import](population-batch-recovery-import.md) · [wave 2 import](population-batch-w2-import.md) · [research pipeline](research-pipeline.md) · [A1 evidence matrix](a1-evidence-matrix.md) · [rubric-refinement audit](rubric-refinement-policy-audit.md)

## Pins and parse

The official zip `FoodData_Central_survey_food_json_2024-10-31.zip` was downloaded to a directory outside the checkout and extracted to `surveyDownload.json`.

| File | SHA-256 |
| --- | --- |
| Archive | `dfb06ae7ddc397ccd570b91c14b75438ab2ba39f64f22d321f61d4a52a77f3eb` |
| Extracted `surveyDownload.json` | `2e7eb9fda92adf1d4d784dba5eaa3a7fd4418cd86ccff383c7c9294d79e9b808` |

Both hashes are pinned in `scripts/nutrition/researchConfig.ts`. The reader now accepts the `SurveyFoods` key. The audit path parsed **5,432 of 5,432** Survey foods, with 0 parse failures and 0 duplicate ids. Foundation 2026-10-29 and SR Legacy 2018-04 hashes still match their existing pins. FNDDS nutrient rows use energy id 1008; derivation codes are uncoded, so imported values take quality `source_reported`.

## Named-record check

| Requested name | FDC ID | FNDDS description | Present |
| --- | ---: | --- | --- |
| Bread, egg, Challah | 2707624 | Bread, egg, Challah | yes |
| Bread, sour dough | 2707646 | Bread, sour dough | yes |

Challah is a clear as-sold match. Sourdough is named, but the catalog identity is wheat sourdough, and the FNDDS input is french or vienna bread that includes sourdough. That stays a proposal.

## Outcome

| Lane | Attempted | Accept | Proposal | Hold |
| --- | ---: | ---: | ---: | ---: |
| A | 30 | 1 | 3 | 26 |
| Q-018 | 33 | 2 | 2 | 29 |
| third-pass | 164 | 3 | 7 | 154 |
| Total | 227 | 6 | 12 | 209 |

The 19 never-attempted A-lane ids are included in the A lane: tamari regular and reduced sodium, Greek yogurt 2% and 5%, goat cheese, the three vinegars, scrambled egg, egg white, oat flour, all-purpose flour, ripe banana, banana puree, passion-fruit pulp, pineapple in heavy syrup, and the three mango forms. None of those 19 is a clear FNDDS match.

## Clear matches imported

| Manifest id | FDC ID | Description | Recipe or mapping note |
| --- | ---: | --- | --- |
| challah-as-sold | 2707624 | Bread, egg, Challah | Mapped 100% from SR Bread, egg |
| brioche-as-sold | 2707682 | Brioche | Seven-input recipe |
| pomegranate-juice-100-percent-ready-to-drink | 2709330 | Pomegranate juice, 100% | Mapped from bottled pomegranate juice |
| paneer-as-sold | 2705740 | Cheese, paneer | Recipe: whole milk and vinegar |
| pepperoni-as-sold | 2706185 | Pepperoni, NFS | Mapped from sliced beef-and-pork pepperoni |
| rice-paper-wrappers-as-sold | 2708166 | Rice paper | Recipe: tapioca, rice flour, salt, water |

## Proposals left unpublished

These records name the catalog food or a close FNDDS identity, but a material attribute, formulation, or mapped input is still unresolved. They are not imported.

| Manifest id | Evidence | Why it stays a proposal |
| --- | --- | --- |
| apple-cider-nonalcoholic-ready-to-drink | 2709319 Apple cider; WWEIA Apple juice; 1 input Apple juice, canned or bottled, unsweetened | FNDDS names apple cider and the WWEIA category is apple juice, so the drink is nonalcoholic. The catalog keeps cider distinct from apple juice, and the profile is mapped from apple juice. Left as a proposal. |
| salsa-red-as-sold | 2709738 Salsa, red; 1 input Sauce, salsa, ready-to-serve; same core profile as Salsa, NFS | FNDDS names red salsa, but the nutrient profile is the same SR salsa record the A1 hold already examined. Formulation of generic red salsa is still not independently documented. Left as a proposal. |
| chocolate-chips-semisweet-as-sold | 2710333 Chocolate chips; 1 input Candies, semisweet chocolate | FNDDS names chocolate chips, but not semisweet, and the profile is the confection record A1 held. Chip formulation is still not independently documented. Left as a proposal. |
| beetroot-juice-ready-to-drink | 2709682 Beet juice; recipe 90% canned beets + 10% water | Named beet juice exists, but the profile is a recipe from canned beets rather than a juice-product record. Left as a proposal. |
| cola-diet-ready-to-drink | 2710542 Soft drink, cola, diet; 1 input low calorie cola or pepper-type | FNDDS names diet cola, but the input is still the cola-or-pepper category that wave 1 held. Left as a proposal. |
| sourdough-bread-wheat-as-sold | 2707646 Bread, sour dough; 1 input Bread, french or vienna (includes sourdough) | Named sourdough exists, but wheat is not documented, and the input is the french/vienna record wave 2 already rejected. Left as a proposal. |
| milk-lactose-free-2-percent-as-sold | 2705391 Milk, lactose free, reduced fat (2%); 1 input regular 2% milk | FNDDS names lactose-free 2% milk, but the nutrient profile is mapped from regular 2% milk. Left as a proposal. |
| milk-lactose-free-nonfat-as-sold | 2705390 Milk, lactose free, fat free (skim); 1 input regular nonfat milk | FNDDS names lactose-free skim milk, but the nutrient profile is mapped from regular nonfat milk. Left as a proposal. |
| milk-lactose-free-whole-as-sold | 2705392 Milk, lactose free, whole; 1 input regular whole milk | FNDDS names lactose-free whole milk, but the nutrient profile is mapped from regular whole milk. Left as a proposal. |
| dragon-fruit-raw | 2709234 Dragon fruit; 1 input Fruit, NFS | Named dragon fruit exists, but the nutrient profile is Fruit, NFS. A superclass cannot stand in for the named identity. Left as a proposal. |
| prosciutto-as-sold | 2705879 Ham, prosciutto; 1 input country-style ham, separable lean only, raw | Named prosciutto exists, but the profile is country ham. A neighbor cannot stand in for the named identity. Left as a proposal. |
| mung-bean-glass-noodles-cooked-drained-without-added-salt | 2708355 Long rice noodles, made from mung beans, cooked; water + dehydrated mung noodles; salt not in the recipe | A cooked mung-noodle record now exists. Drained and without-added-salt are not documented. Left as a proposal. |

## Per-item dry-run

Every unresolved id was searched against the full FNDDS file by description, not by a six-candidate bundle. Token overlap alone was not treated as a match.

| Lane | Manifest id | Catalog name | State | Decision | Evidence | Reason |
| --- | --- | --- | --- | --- | --- | --- |
| A | apple-cider-nonalcoholic-ready-to-drink | Apple cider, nonalcoholic | ready-to-drink | proposal | 2709319 Apple cider; WWEIA Apple juice; 1 input Apple juice, canned or bottled, unsweetened | FNDDS names apple cider and the WWEIA category is apple juice, so the drink is nonalcoholic. The catalog keeps cider distinct from apple juice, and the profile is mapped from apple juice. Left as a proposal. |
| A | ginger-beer-nonalcoholic-ready-to-drink | Ginger beer, nonalcoholic | ready-to-drink | hold | 2710555 Soft drink, ginger ale; 2710610 Beer, nonalcoholic | Ginger ale and nonalcoholic beer are different products. No ginger beer record. |
| A | pear-juice-100-percent-ready-to-drink | Pear juice, 100% | ready-to-drink | hold | 2709377 Baby Toddler juice, pear; canned pear juice pack | No 100% pear juice record. Baby juice and canned pears are different products or states. |
| A | mustard-dijon-as-sold | Mustard, Dijon | as-sold | hold | 2710085 Mustard; input yellow prepared mustard | FNDDS Mustard maps to yellow mustard. Dijon is still not yellow mustard. |
| A | panko-breadcrumbs-as-sold | Panko breadcrumbs | as-sold | hold | none | No panko record. Grated crumbs remain a different product. |
| A | cacao-nibs-as-sold | Cacao nibs | as-sold | hold | none | No cacao nibs record. |
| A | miso-red-as-sold | Miso, red | as-sold | hold | 2707439 Miso | Generic miso does not document red. |
| A | miso-white-as-sold | Miso, white | as-sold | hold | 2707439 Miso | Generic miso does not document white. |
| A | pomegranate-juice-100-percent-ready-to-drink | Pomegranate juice, 100% | ready-to-drink | accept | 2709330 Pomegranate juice, 100%; 1 input Pomegranate juice, bottled; core complete | FNDDS name documents 100% juice, which was the A1 cure. The 40-50% juice beverage 2710593 is a different product. Input is the bottled juice record. |
| A | salsa-red-as-sold | Salsa, red | as-sold | proposal | 2709738 Salsa, red; 1 input Sauce, salsa, ready-to-serve; same core profile as Salsa, NFS | FNDDS names red salsa, but the nutrient profile is the same SR salsa record the A1 hold already examined. Formulation of generic red salsa is still not independently documented. Left as a proposal. |
| A | chocolate-chips-semisweet-as-sold | Chocolate chips, semisweet | as-sold | proposal | 2710333 Chocolate chips; 1 input Candies, semisweet chocolate | FNDDS names chocolate chips, but not semisweet, and the profile is the confection record A1 held. Chip formulation is still not independently documented. Left as a proposal. |
| A | tamari-regular-as-sold (never attempted before this pass) | Tamari, regular | as-sold | hold | none | No tamari record. |
| A | greek-yogurt-plain-2-percent-fat-as-sold (never attempted before this pass) | Greek yogurt, plain, 2% fat | as-sold | hold | 2705423 Yogurt, Greek, low fat milk, plain | Low fat is not 2%. |
| A | greek-yogurt-plain-5-percent-fat-as-sold (never attempted before this pass) | Greek yogurt, plain, 5% fat | as-sold | hold | 2705422 Yogurt, Greek, whole milk, plain | Whole milk is not 5%. |
| A | goat-cheese-soft-chevre-as-sold (never attempted before this pass) | Goat cheese, soft chevre | as-sold | hold | 2705716 Cheese, goat; input goat cheese, semisoft type | Semisoft goat cheese is not fresh chevre. |
| A | tamari-reduced-sodium-as-sold (never attempted before this pass) | Tamari, reduced sodium | as-sold | hold | none | No reduced-sodium tamari record. |
| A | vinegar-champagne-liquid-as-sold (never attempted before this pass) | Vinegar, champagne | liquid-as-sold | hold | 2709351 Vinegar; input cider vinegar | Generic vinegar maps to cider vinegar. Champagne vinegar is absent. |
| A | vinegar-rice-seasoned-liquid-as-sold (never attempted before this pass) | Vinegar, rice, seasoned | liquid-as-sold | hold | 2709351 Vinegar | No seasoned rice vinegar record. |
| A | vinegar-sherry-liquid-as-sold (never attempted before this pass) | Vinegar, sherry | liquid-as-sold | hold | 2709351 Vinegar | No sherry vinegar record. |
| A | chicken-egg-scrambled-cooked-without-added-fat (never attempted before this pass) | Chicken egg, scrambled | cooked-without-added-fat | hold | 2707205 Egg omelet or scrambled egg, no added fat; includes salt | Omelet and scrambled egg are pooled, and salt is added. |
| A | chicken-egg-white-cooked-without-added-fat (never attempted before this pass) | Chicken egg white | cooked-without-added-fat | hold | 2707289 Egg white omelet, scrambled, or fried, no added fat; includes salt | Omelet, scrambled, and fried are pooled, and salt is added. |
| A | oat-flour-dry (never attempted before this pass) | Oat flour | dry | hold | none | No oat flour record. |
| A | wheat-flour-all-purpose-enriched-dry (never attempted before this pass) | Wheat flour, all-purpose, enriched | dry | hold | none as a flour record | No all-purpose flour record. Bleached versus unbleached remains unresolved. |
| A | banana-ripe-raw (never attempted before this pass) | Banana, ripe | raw | hold | 2709224 Banana, raw; 90% ripe/slightly ripe + 10% overripe | Still a ripeness composite, not ripe-only. |
| A | banana-pureed-unsweetened (never attempted before this pass) | Banana | pureed-unsweetened | hold | 2709224 Banana, raw; baby banana records | No unsweetened banana puree record. |
| A | passion-fruit-pulp-pureed-unsweetened (never attempted before this pass) | Passion fruit pulp | pureed-unsweetened | hold | 2709248 Passion fruit, raw; 2709328 juice | Raw fruit and juice are not pureed pulp. |
| A | pineapple-canned-in-heavy-syrup-drained (never attempted before this pass) | Pineapple | canned-in-heavy-syrup-drained | hold | 2709262 Pineapple, canned, in syrup; solids and liquids | Syrup pack is not documented as heavy syrup, and the record is not drained. |
| A | mango-dried-unsweetened (never attempted before this pass) | Mango | dried-unsweetened | hold | 2709205 Mango, dried; input sweetened dried mango | Dried mango is sweetened. |
| A | mango-frozen-unsweetened (never attempted before this pass) | Mango | frozen-unsweetened | hold | 2709244 Mango, frozen; input raw mango | Frozen mango is mapped from raw mango, and unsweetened is not documented. |
| A | mango-pureed-unsweetened (never attempted before this pass) | Mango | pureed-unsweetened | hold | 2709345 Mango nectar | Nectar is not unsweetened mango puree. |
| Q-018 | allulose-crystalline-as-sold | Allulose, crystalline | as-sold | hold | none | No allulose record. |
| Q-018 | aromatic-bitters-ready-to-drink | Aromatic bitters | ready-to-drink | hold | none | No bitters record. |
| Q-018 | beer-india-pale-ale-ready-to-drink | Beer, India pale ale | ready-to-drink | hold | 2710616 Beer | Generic beer does not document IPA. |
| Q-018 | beer-stout-ready-to-drink | Beer, stout | ready-to-drink | hold | 2710616 Beer | Generic beer does not document stout. |
| Q-018 | beetroot-juice-ready-to-drink | Beetroot juice | ready-to-drink | proposal | 2709682 Beet juice; recipe 90% canned beets + 10% water | Named beet juice exists, but the profile is a recipe from canned beets rather than a juice-product record. Left as a proposal. |
| Q-018 | brioche-as-sold | Brioche | as-sold | accept | 2707682 Brioche; 7-input recipe (milk, yeast, butter, salt, sugar, enriched flour, eggs); core complete | Named brioche as sold. Wave 1 found no brioche record in Foundation or SR Legacy. Values are recipe-derived. |
| Q-018 | butter-browned-retained-fat-and-milk-solids | Butter | browned-retained-fat-and-milk-solids | hold | none | No browned-butter record. |
| Q-018 | challah-as-sold | Challah | as-sold | accept | 2707624 Bread, egg, Challah; untoasted; 1 input Bread, egg; core complete | Named challah as sold. Wave 2's cure was a challah-specific record. Recipe-derived from SR Bread, egg. Toasted sibling 2707625 is a different state. |
| Q-018 | cheese-tortellini-cooked-drained-without-added-salt | Cheese tortellini | cooked-drained-without-added-salt | hold | 2708792 Tortellini, cheese-filled, no sauce; input as purchased | As-purchased tortellini is not cooked and drained, and salt is not documented as absent. |
| Q-018 | chicken-breast-skinless-poached-without-added-salt | Chicken breast, skinless | poached-without-added-salt | hold | 2705956 baked/broiled/roasted skin not eaten; includes salt | No poached chicken breast record. Roasted skinless breast includes salt. |
| Q-018 | chicken-broth-no-added-salt-ready-to-use | Chicken broth, no added salt | ready-to-use | hold | 2707133 Soup, chicken, canned | Chicken soup is not no-salt-added broth. |
| Q-018 | cola-diet-ready-to-drink | Cola, diet | ready-to-drink | proposal | 2710542 Soft drink, cola, diet; 1 input low calorie cola or pepper-type | FNDDS names diet cola, but the input is still the cola-or-pepper category that wave 1 held. Left as a proposal. |
| Q-018 | dashi-kombu-and-bonito-unsalted-ready-to-use | Dashi, kombu and bonito, unsalted | ready-to-use | hold | none | No dashi record. |
| Q-018 | elderflower-liqueur-ready-to-drink | Elderflower liqueur | ready-to-drink | hold | 2710623 Liqueur | Generic liqueur does not document elderflower. |
| Q-018 | erythritol-as-sold | Erythritol | as-sold | hold | none | No erythritol record. |
| Q-018 | kombucha-plain-ready-to-drink | Kombucha, plain | ready-to-drink | hold | 2710509 Tea, kombucha; tea + sugar recipe | Kombucha is a sweetened tea recipe, not plain kombucha. |
| Q-018 | maraschino-liqueur-ready-to-drink | Maraschino liqueur | ready-to-drink | hold | 2709229 Cherries, maraschino; 2710623 Liqueur | Maraschino cherries and generic liqueur are not maraschino liqueur. |
| Q-018 | matcha-powder-dry | Matcha powder | dry | hold | none | No matcha record. |
| Q-018 | orange-liqueur-ready-to-drink | Orange liqueur | ready-to-drink | hold | 2710623 Liqueur | Generic liqueur does not document orange liqueur. |
| Q-018 | paprika-smoked-dry-ground-or-powdered | Paprika, smoked | dry-ground-or-powdered | hold | none | No smoked paprika record. |
| Q-018 | rice-jasmine-cooked-in-water-without-added-salt | Rice, jasmine | cooked-in-water-without-added-salt | hold | generic rice records | No jasmine rice record. |
| Q-018 | rice-jasmine-dry | Rice, jasmine | dry | hold | generic rice records | No jasmine rice record. |
| Q-018 | salmon-pink-with-bones-canned-water-packed-drained | Salmon, pink, with bones | canned-water-packed-drained | hold | 2706291 Fish, salmon, canned; input drained solids without skin and bones | The canned salmon profile is without bones. |
| Q-018 | shrimp-peeled-cooked-moist-heat | Shrimp, peeled | cooked-moist-heat | hold | 2706363 Shrimp, steamed or boiled; includes salt; peeling not documented | Peeling is not documented, and salt is added. |
| Q-018 | sugar-dark-muscovado-as-sold | Sugar, dark muscovado | as-sold | hold | none | No muscovado record. |
| Q-018 | tonic-water-diet-ready-to-drink | Tonic water, diet | ready-to-drink | hold | 2710538 Water, tonic | Only regular tonic water exists. |
| Q-018 | trout-steelhead-cooked-dry-heat-without-added-fat | Trout, steelhead | cooked-dry-heat-without-added-fat | hold | 2706302 Fish, trout, NFS; input fried trout | Generic trout is not steelhead, and the NFS profile is fried. |
| Q-018 | trout-steelhead-raw | Trout, steelhead | raw | hold | 2706302 Fish, trout, NFS | No raw steelhead record. |
| Q-018 | vermouth-dry-ready-to-drink | Vermouth, dry | ready-to-drink | hold | none | No vermouth record. |
| Q-018 | vermouth-sweet-ready-to-drink | Vermouth, sweet | ready-to-drink | hold | none | No vermouth record. |
| Q-018 | water-purified-ready-to-drink | Water, purified | ready-to-drink | hold | 2710708 Water, bottled, plain; 2710707 Water, tap | Neither bottled nor tap water documents purification. |
| Q-018 | wine-port-ready-to-drink | Wine, port | ready-to-drink | hold | 2710687 Wine, sparkling; table wines | No port record. |
| Q-018 | wine-sparkling-brut-ready-to-drink | Wine, sparkling, brut | ready-to-drink | hold | 2710687 Wine, sparkling | Sparkling wine does not document brut. |
| third-pass | sourdough-bread-wheat-as-sold | Sourdough bread, wheat | as-sold | proposal | 2707646 Bread, sour dough; 1 input Bread, french or vienna (includes sourdough) | Named sourdough exists, but wheat is not documented, and the input is the french/vienna record wave 2 already rejected. Left as a proposal. |
| third-pass | white-sandwich-bread-enriched-as-sold | White sandwich bread, enriched | as-sold | hold | 2707598 Bread, white; input commercially prepared white bread | Enrichment is not documented. |
| third-pass | aioli-as-sold | Aioli | as-sold | hold | none | No aioli record. |
| third-pass | apple-butter-unsweetened-as-sold | Apple butter, unsweetened | as-sold | hold | none | No apple butter record. |
| third-pass | chili-garlic-sauce-as-sold | Chili garlic sauce | as-sold | hold | 2709735 Tomato chili sauce; 2710169 Garlic sauce | Tomato chili sauce and generic garlic sauce are different products. |
| third-pass | coconut-aminos-as-sold | Coconut aminos | as-sold | hold | none | No coconut aminos record. |
| third-pass | curry-paste-thai-green-as-sold | Curry paste, Thai green | as-sold | hold | curry mixed dishes | No green curry paste record. |
| third-pass | curry-paste-thai-red-as-sold | Curry paste, Thai red | as-sold | hold | curry mixed dishes | No red curry paste record. |
| third-pass | doenjang-as-sold | Doenjang | as-sold | hold | 2707439 Miso | Miso is not doenjang. |
| third-pass | doubanjiang-as-sold | Doubanjiang | as-sold | hold | none | No doubanjiang record. |
| third-pass | gochujang-as-sold | Gochujang | as-sold | hold | none | No gochujang record. |
| third-pass | hot-sauce-vinegar-based-as-sold | Hot sauce, vinegar-based | as-sold | hold | 2710093 Hot pepper sauce; input TABASCO | The hot pepper sauce profile is a branded SKU, and a vinegar base is not documented as a generic record. |
| third-pass | jam-strawberry-as-sold | Jam, strawberry | as-sold | hold | 2710301 Jam; input Jams and preserves | Generic jam does not document strawberry. |
| third-pass | mustard-whole-grain-as-sold | Mustard, whole grain | as-sold | hold | 2710085 Mustard; input yellow prepared mustard | Yellow mustard is not whole-grain mustard. |
| third-pass | nutritional-yeast-fortified-as-sold | Nutritional yeast, fortified | as-sold | hold | 2710005 Yeast; baker's yeast | Baker's yeast is not nutritional yeast, and fortification is undocumented. |
| third-pass | nutritional-yeast-unfortified-as-sold | Nutritional yeast, unfortified | as-sold | hold | 2710005 Yeast; baker's yeast | Baker's yeast is not nutritional yeast. |
| third-pass | olive-kalamata-brined-drained | Olive, Kalamata | brined-drained | hold | 2710088 Olives, NFS; green; black; stuffed | No Kalamata record. |
| third-pass | sambal-oelek-as-sold | Sambal oelek | as-sold | hold | none | No sambal oelek record. |
| third-pass | soy-sauce-dark-chinese-style-as-sold | Soy sauce, dark Chinese-style | as-sold | hold | none named dark Chinese soy | No dark Chinese soy sauce record. |
| third-pass | sweet-chili-sauce-as-sold | Sweet chili sauce | as-sold | hold | 2709735 Tomato chili sauce | Tomato chili sauce is a different product. |
| third-pass | tahini-dressing-as-sold | Tahini dressing | as-sold | hold | 2707587 Tahini; sesame butter | Tahini paste is not tahini dressing. |
| third-pass | tomato-paste-with-salt-as-sold | Tomato paste, with salt | as-sold | hold | none named salted paste | No tomato paste record documents added salt. |
| third-pass | vinegar-rice-unseasoned-liquid-as-sold | Vinegar, rice, unseasoned | liquid-as-sold | hold | 2709351 Vinegar | No unseasoned rice vinegar record. |
| third-pass | vinegar-white-wine-liquid-as-sold | Vinegar, white wine | liquid-as-sold | hold | 2709351 Vinegar; 2710689 Wine, white | Cider vinegar and white wine are not white wine vinegar. |
| third-pass | halloumi-as-sold | Halloumi | as-sold | hold | none | No halloumi record. |
| third-pass | kefir-plain-whole-milk-as-sold | Kefir, plain, whole milk | as-sold | hold | 2705394 Kefir; 50/50 LIFEWAY lowfat strawberry and plain | The kefir profile is branded, lowfat, and half strawberry. |
| third-pass | labneh-plain-whole-milk-as-sold | Labneh, plain, whole milk | as-sold | hold | none | No labneh record. |
| third-pass | light-cream-20-percent-fat-as-sold | Light cream, 20% fat | as-sold | hold | 2705593 Cream, light; input Cream, fluid, light | Light cream still does not document 20% fat. |
| third-pass | manchego-as-sold | Manchego | as-sold | hold | none | No manchego record. |
| third-pass | mascarpone-as-sold | Mascarpone | as-sold | hold | none | No mascarpone record. |
| third-pass | milk-powder-whole-as-sold | Milk powder, whole | as-sold | hold | 2705585 Milk, dry, not reconstituted; input nonfat dry milk; 2705397 reconstituted whole | The unreconstituted dry milk record is nonfat. Fortification of whole milk powder remains unresolved. |
| third-pass | milk-lactose-free-2-percent-as-sold | Milk, lactose-free, 2% | as-sold | proposal | 2705391 Milk, lactose free, reduced fat (2%); 1 input regular 2% milk | FNDDS names lactose-free 2% milk, but the nutrient profile is mapped from regular 2% milk. Left as a proposal. |
| third-pass | milk-lactose-free-nonfat-as-sold | Milk, lactose-free, nonfat | as-sold | proposal | 2705390 Milk, lactose free, fat free (skim); 1 input regular nonfat milk | FNDDS names lactose-free skim milk, but the nutrient profile is mapped from regular nonfat milk. Left as a proposal. |
| third-pass | milk-lactose-free-whole-as-sold | Milk, lactose-free, whole | as-sold | proposal | 2705392 Milk, lactose free, whole; 1 input regular whole milk | FNDDS names lactose-free whole milk, but the nutrient profile is mapped from regular whole milk. Left as a proposal. |
| third-pass | paneer-as-sold | Paneer | as-sold | accept | 2705740 Cheese, paneer; recipe whole milk + distilled vinegar; core complete | Named paneer as sold. Recovery found no paneer record. Values are recipe-derived. Palak paneer is a mixed dish. |
| third-pass | pepper-jack-as-sold | Pepper Jack | as-sold | hold | 2705720 Cheese, Monterey | Monterey is not pepper jack. |
| third-pass | skyr-plain-nonfat-as-sold | Skyr, plain, nonfat | as-sold | hold | Greek and regular nonfat yogurt | No skyr record. |
| third-pass | chicken-egg-white-pasteurized-liquid | Chicken egg white | pasteurized-liquid | hold | raw and cooked egg white records | No liquid pasteurized egg-white record. |
| third-pass | chicken-egg-whole-pasteurized-liquid | Chicken egg, whole | pasteurized-liquid | hold | 2707152 Egg, whole, raw | No liquid pasteurized whole-egg record. |
| third-pass | potato-starch-dry | Potato starch | dry | hold | none | No potato starch record. |
| third-pass | tapioca-starch-dry | Tapioca starch | dry | hold | tapioca pudding records | Tapioca pudding is not tapioca starch. |
| third-pass | dragon-fruit-raw | Dragon fruit | raw | proposal | 2709234 Dragon fruit; 1 input Fruit, NFS | Named dragon fruit exists, but the nutrient profile is Fruit, NFS. A superclass cannot stand in for the named identity. Left as a proposal. |
| third-pass | elderberry-cooked-without-added-sugar | Elderberry | cooked-without-added-sugar | hold | none | No elderberry record. |
| third-pass | goldenberry-raw | Goldenberry | raw | hold | none | No goldenberry record. |
| third-pass | mangosteen-raw | Mangosteen | raw | hold | none | No mangosteen record. |
| third-pass | peach-canned-in-juice-drained | Peach | canned-in-juice-drained | hold | 2709252 Peach, canned, juice pack; solids and liquids plus apple juice concentrate | Juice-pack peach is not drained. |
| third-pass | pear-canned-in-juice-drained | Pear | canned-in-juice-drained | hold | 2709258 Pear, canned, juice pack; solids and liquids plus apple juice concentrate | Juice-pack pear is not drained. |
| third-pass | quince-cooked-without-added-sugar | Quince | cooked-without-added-sugar | hold | none | No quince record. |
| third-pass | rambutan-raw | Rambutan | raw | hold | none | No rambutan record. |
| third-pass | redcurrant-raw | Redcurrant | raw | hold | 2709201 Currants, dried | Dried currants are not raw redcurrants. |
| third-pass | rhubarb-cooked-without-added-sugar | Rhubarb | cooked-without-added-sugar | hold | 2709268 Rhubarb; recipe includes sugar | Cooked rhubarb includes added sugar. |
| third-pass | emmer-farro-cooked-in-water-without-added-salt | Emmer farro | cooked-in-water-without-added-salt | hold | none | No farro record. |
| third-pass | freekeh-dry | Freekeh | dry | hold | none | No freekeh record. |
| third-pass | oatmeal-rolled-oats-cooked-in-water-without-added-salt | Oatmeal, rolled oats | cooked-in-water-without-added-salt | hold | 2708381 Oatmeal, regular or quick, made with water, no added fat; includes salt; 2708489 Oats, raw | Cooked oatmeal does not document rolled oats, and salt is added. |
| third-pass | oatmeal-steel-cut-oats-cooked-in-water-without-added-salt | Oatmeal, steel-cut oats | cooked-in-water-without-added-salt | hold | oatmeal records | No cooked steel-cut oat record. |
| third-pass | polenta-cooked-in-water-without-added-salt | Polenta | cooked-in-water-without-added-salt | hold | none | No polenta record. |
| third-pass | rice-arborio-dry | Rice, arborio | dry | hold | generic rice records | No arborio record. |
| third-pass | almond-extract-as-sold | Almond extract | as-sold | hold | almond milk records | No almond extract record. |
| third-pass | chili-flakes-dried | Chili flakes | dried | hold | none | No chili flake record. |
| third-pass | chinese-five-spice-dry-ground-or-powdered | Chinese five-spice | dry-ground-or-powdered | hold | none | No five-spice record. |
| third-pass | curry-leaves-fresh | Curry leaves | fresh | hold | curry dishes | No curry leaf record. |
| third-pass | garam-masala-dry-ground-or-powdered | Garam masala | dry-ground-or-powdered | hold | none | No garam masala record. |
| third-pass | gochugaru-dried | Gochugaru | dried | hold | none | No gochugaru record. |
| third-pass | italian-herb-seasoning-dry-ground-or-powdered | Italian herb seasoning | dry-ground-or-powdered | hold | Italian dressing and sandwiches | No Italian herb seasoning record. |
| third-pass | mint-dried | Mint | dried | hold | mint candy | No dried mint record. |
| third-pass | mint-fresh | Mint | fresh | hold | mint candy | No fresh mint record. |
| third-pass | mustard-brown-whole-dried-seed | Mustard, brown | whole-dried-seed | hold | none | No whole brown mustard seed record. |
| third-pass | mustard-yellow-whole-dried-seed | Mustard, yellow | whole-dried-seed | hold | none | No whole yellow mustard seed record. |
| third-pass | oregano-fresh | Oregano | fresh | hold | none | No fresh oregano record. |
| third-pass | paprika-sweet-dry-ground-or-powdered | Paprika, sweet | dry-ground-or-powdered | hold | none | No sweet paprika record. |
| third-pass | sage-fresh | Sage | fresh | hold | none | No fresh sage record. |
| third-pass | shiso-fresh | Shiso | fresh | hold | none | No shiso record. |
| third-pass | star-anise-dry-ground-or-powdered | Star anise | dry-ground-or-powdered | hold | none | No star anise record. |
| third-pass | sumac-dry-ground-or-powdered | Sumac | dry-ground-or-powdered | hold | none | No sumac record. |
| third-pass | tarragon-fresh | Tarragon | fresh | hold | none | No fresh tarragon record. |
| third-pass | vanilla-bean-dried | Vanilla bean | dried | hold | vanilla ice cream and yogurt | No vanilla bean record. |
| third-pass | za-atar-dry-ground-or-powdered | Za'atar | dry-ground-or-powdered | hold | none | No za'atar record. |
| third-pass | cannellini-bean-boiled-drained-without-added-salt | Cannellini bean | boiled-drained-without-added-salt | hold | generic bean records | No cannellini record. |
| third-pass | lentil-black-dry | Lentil, black | dry | hold | generic lentil or black bean records | No black lentil record. |
| third-pass | lupini-beans-brined-and-drained-as-sold | Lupini beans, brined and drained | as-sold | hold | none | No lupini record. |
| third-pass | seitan-plain-as-sold | Seitan, plain | as-sold | hold | none | No seitan record. |
| third-pass | bacon-pan-fried-drained | Bacon | pan-fried-drained | hold | 2705889 Pork bacon, smoked or cured, cooked; pan-fried, drained not documented | Pan-fried bacon does not document drained. |
| third-pass | chorizo-mexican-style-pan-fried-drained | Chorizo, Mexican-style | pan-fried-drained | hold | 2706179 Chorizo; input cooked pan-fried pork chorizo | Mexican-style raw/drained identity is not documented, and drained is not documented. |
| third-pass | chorizo-mexican-style-raw | Chorizo, Mexican-style | raw | hold | 2706179 Chorizo; cooked | The only chorizo record is cooked. |
| third-pass | pancetta-as-sold | Pancetta | as-sold | hold | none | No pancetta record. |
| third-pass | pepperoni-as-sold | Pepperoni | as-sold | accept | 2706185 Pepperoni, NFS; 1 input Pepperoni, beef and pork, sliced; core complete | Named pepperoni as sold. Reduced-fat and reduced-sodium siblings stay unused. Recovery found no plain pepperoni record. |
| third-pass | pork-belly-roasted-without-added-fat | Pork belly | roasted-without-added-fat | hold | 2705901 Pork, belly; roasted backrib composite plus salt | Pork belly is a roasted rib composite with salt, not belly roasted without added fat. |
| third-pass | pork-sausage-fresh-raw | Pork sausage, fresh | raw | hold | 2706191 Pork sausage; cooked pan-fried | The pork sausage record is cooked. |
| third-pass | pork-sparerib-meat-boneless-raw | Pork sparerib meat, boneless | raw | hold | none | No boneless sparerib record. |
| third-pass | pork-sparerib-meat-boneless-roasted-without-added-fat | Pork sparerib meat, boneless | roasted-without-added-fat | hold | none | No boneless roasted sparerib record. |
| third-pass | prosciutto-as-sold | Prosciutto | as-sold | proposal | 2705879 Ham, prosciutto; 1 input country-style ham, separable lean only, raw | Named prosciutto exists, but the profile is country ham. A neighbor cannot stand in for the named identity. Left as a proposal. |
| third-pass | mushroom-porcini-dried | Mushroom, porcini | dried | hold | none | No porcini record. |
| third-pass | mushroom-wood-ear-dried | Mushroom, wood ear | dried | hold | none | No wood ear record. |
| third-pass | truffle-black-raw | Truffle, black | raw | hold | none | No black truffle record. |
| third-pass | truffle-white-raw | Truffle, white | raw | hold | none | No white truffle record. |
| third-pass | peanut-butter-unsalted-no-added-sugar-as-sold | Peanut butter, unsalted, no added sugar | as-sold | hold | 2707537 Peanut butter; input with salt; 2707539 lower sodium and lower sugar | No unsalted no-sugar-added peanut butter record. |
| third-pass | duck-fat-as-sold | Duck fat | as-sold | hold | duck meat records | No duck fat record. |
| third-pass | sesame-oil-toasted-as-sold | Sesame oil, toasted | as-sold | hold | 2710190 Sesame oil; input salad or cooking sesame oil | Toasting is not documented. |
| third-pass | goat-lean-cooked-without-added-fat | Goat, lean | cooked-without-added-fat | hold | 2705908 Goat; roasted goat plus salt | Lean is not documented, and salt is added. |
| third-pass | goat-lean-raw | Goat, lean | raw | hold | 2705908 Goat; cooked | The goat record is cooked, and lean is not documented. |
| third-pass | rabbit-lean-cooked-without-added-fat | Rabbit, lean | cooked-without-added-fat | hold | 2705912 Rabbit; stewed plus salt | Lean is not documented, and salt is added. |
| third-pass | rabbit-lean-raw | Rabbit, lean | raw | hold | 2705912 Rabbit; cooked | The rabbit record is cooked, and lean is not documented. |
| third-pass | venison-lean-cooked-without-added-fat | Venison, lean | cooked-without-added-fat | hold | 2705913 Venison, NFS; cooked plus salt | Lean is not documented, and salt is added. |
| third-pass | cheese-ravioli-cooked-drained-without-added-salt | Cheese ravioli | cooked-drained-without-added-salt | hold | 2708767 Ravioli, cheese-filled, no sauce; recipe includes salt | Cooked ravioli includes salt, and drained without salt is not documented. |
| third-pass | mung-bean-glass-noodles-cooked-drained-without-added-salt | Mung bean glass noodles | cooked-drained-without-added-salt | proposal | 2708355 Long rice noodles, made from mung beans, cooked; water + dehydrated mung noodles; salt not in the recipe | A cooked mung-noodle record now exists. Drained and without-added-salt are not documented. Left as a proposal. |
| third-pass | pasta-rice-corn-blend-gluten-free-dry | Pasta, rice-corn blend, gluten-free | dry | hold | 2708359 Pasta, gluten free; cooked corn and rice pasta | The gluten-free pasta record is cooked, not dry. |
| third-pass | potato-gnocchi-cooked-drained-without-added-salt | Potato gnocchi | cooked-drained-without-added-salt | hold | 2708722 Gnocchi, potato; recipe includes salt, milk, and butter | Gnocchi includes salt and fat, and drained without salt is not documented. |
| third-pass | ramen-noodles-plain-without-seasoning-dry | Ramen noodles, plain, without seasoning | dry | hold | ramen soup and bowls | No plain dry ramen record. |
| third-pass | rice-paper-wrappers-as-sold | Rice paper wrappers | as-sold | accept | 2708166 Rice paper; recipe tapioca, rice flour, salt, water; portions are paper diameters; core complete | Named rice paper, and the portions are wrapper papers. Recovery found no rice paper record. Values are recipe-derived. |
| third-pass | shirataki-noodles-ready-to-eat-drained | Shirataki noodles | ready-to-eat-drained | hold | none | No shirataki record. |
| third-pass | udon-noodles-cooked-drained-without-added-salt | Udon noodles | cooked-drained-without-added-salt | hold | none | No udon record. |
| third-pass | duck-breast-meat-and-skin-raw | Duck breast, meat and skin | raw | hold | 2706137-2706140 cooked/roasted duck | Only cooked duck records exist, and breast is not named. |
| third-pass | duck-leg-meat-and-skin-raw | Duck leg, meat and skin | raw | hold | cooked duck records | Only cooked duck records exist, and leg is not named. |
| third-pass | ground-turkey-99-percent-lean-1-percent-fat-pan-browned-drained-raw-formulation-99-1 | Ground turkey, 99% lean / 1% fat | pan-browned-drained | hold | 2706133 Turkey, ground; 93% lean cooked plus salt | No 99/1 ground turkey record. |
| third-pass | ground-turkey-99-percent-lean-1-percent-fat-raw-raw-formulation-99-1 | Ground turkey, 99% lean / 1% fat | raw | hold | 2706133 Turkey, ground; cooked 93/7 | No raw 99/1 ground turkey record. |
| third-pass | quail-meat-and-skin-roasted-without-added-fat | Quail, meat and skin | roasted-without-added-fat | hold | 2706149 Quail, cooked; total edible plus salt | Roasted meat and skin without added fat is not documented, and salt is added. |
| third-pass | lobster-meat-cooked-moist-heat | Lobster meat | cooked-moist-heat | hold | 2706349 Lobster; input northern lobster, raw | FNDDS lobster is northern and raw. Species and cooked state remain unresolved. |
| third-pass | lobster-meat-raw | Lobster meat | raw | hold | 2706349 Lobster; input northern lobster, raw | FNDDS lobster uses northern lobster only. The catalog id names no species. |
| third-pass | mussel-meat-cooked-moist-heat | Mussel meat | cooked-moist-heat | hold | 2706350 Mussels; input blue mussel, raw | Only blue mussel is documented, and the record is raw. |
| third-pass | mussel-meat-raw | Mussel meat | raw | hold | 2706350 Mussels; input blue mussel, raw | Only blue mussel is documented. The catalog id is generic mussel meat. |
| third-pass | squid-cooked-moist-heat | Squid | cooked-moist-heat | hold | Puerto Rican rice with squid | No moist-heat squid record. |
| third-pass | dulse-dried | Dulse | dried | hold | none | No dulse record. |
| third-pass | kelp-noodles-ready-to-eat-drained | Kelp noodles | ready-to-eat-drained | hold | none | No kelp noodle record. |
| third-pass | kombu-dried | Kombu | dried | hold | none | No dried kombu record. |
| third-pass | kombu-rehydrated-drained | Kombu | rehydrated-drained | hold | none | No rehydrated kombu record. |
| third-pass | nori-dried | Nori | dried | hold | none | No nori record. |
| third-pass | sea-lettuce-dried | Sea lettuce | dried | hold | none | No sea lettuce record. |
| third-pass | wakame-dried | Wakame | dried | hold | none | No wakame record. |
| third-pass | chicken-bone-broth-ready-to-use | Chicken bone broth | ready-to-use | hold | chicken soup records | No bone broth record. |
| third-pass | dashi-granules-concentrated-dry | Dashi granules | concentrated-dry | hold | none | No dashi granule record. |
| third-pass | vegetable-bouillon-concentrated-dry | Vegetable bouillon | concentrated-dry | hold | none | No vegetable bouillon record. |
| third-pass | vegetable-broth-no-added-salt-ready-to-use | Vegetable broth, no added salt | ready-to-use | hold | none | No no-salt-added vegetable broth record. |
| third-pass | date-syrup-as-sold | Date syrup | as-sold | hold | 2709203 Date | Date fruit is not date syrup. |
| third-pass | dextrose-as-sold | Dextrose | as-sold | hold | none | No dextrose record. |
| third-pass | glycerol-food-grade-as-sold | Glycerol, food grade | as-sold | hold | none | No glycerol record. |
| third-pass | invert-sugar-syrup-as-sold | Invert sugar syrup | as-sold | hold | none | No invert syrup record. |
| third-pass | isomalt-as-sold | Isomalt | as-sold | hold | none | No isomalt record. |
| third-pass | lactitol-as-sold | Lactitol | as-sold | hold | none | No lactitol record. |
| third-pass | lactose-as-sold | Lactose | as-sold | hold | lactose-free milk records | No lactose record. |
| third-pass | maltitol-as-sold | Maltitol | as-sold | hold | none | No maltitol record. |
| third-pass | maltose-as-sold | Maltose | as-sold | hold | none | No maltose record. |
| third-pass | mannitol-as-sold | Mannitol | as-sold | hold | none | No mannitol record. |
| third-pass | rice-syrup-as-sold | Rice syrup | as-sold | hold | none | No rice syrup record. |
| third-pass | sorbitol-as-sold | Sorbitol | as-sold | hold | none | No sorbitol record. |
| third-pass | sugar-coconut-as-sold | Sugar, coconut | as-sold | hold | none | No coconut sugar record. |
| third-pass | sugar-demerara-as-sold | Sugar, demerara | as-sold | hold | none | No demerara record. |
| third-pass | sugar-light-muscovado-as-sold | Sugar, light muscovado | as-sold | hold | none | No muscovado record. |
| third-pass | xylitol-as-sold | Xylitol | as-sold | hold | none | No xylitol record. |
| third-pass | anaheim-pepper-raw | Anaheim pepper | raw | hold | none | No Anaheim pepper record. |
| third-pass | artichoke-heart-canned-drained | Artichoke heart | canned-drained | hold | 2709766 Artichoke; cooked globe artichoke | Cooked whole artichoke is not canned drained hearts. |
| third-pass | artichoke-heart-oil-packed-drained | Artichoke heart | oil-packed-drained | hold | 2709766 Artichoke | No oil-packed artichoke heart record. |
| third-pass | beetroot-pickled-drained | Beetroot | pickled-drained | hold | 2710071 Beets, pickled; input canned pickled beets, solids and liquids | The pickled beet record is solids and liquids, not drained. |
| third-pass | cassava-cooked-without-added-fat | Cassava | cooked-without-added-fat | hold | 2709564 Cassava, cooked; includes salt and oil or table fat | Cooked cassava includes added fat and salt. |
| third-pass | delicata-squash-raw | Delicata squash | raw | hold | winter squash records | No delicata record. |
| third-pass | escarole-raw | Escarole | raw | hold | 2709592 Escarole, cooked | Only cooked escarole exists. |
| third-pass | habanero-pepper-raw | Habanero pepper | raw | hold | none | No habanero record. |
| third-pass | kabocha-squash-raw | Kabocha squash | raw | hold | winter squash records | No kabocha record. |
| third-pass | romanesco-raw | Romanesco | raw | hold | none | No romanesco record. |
| third-pass | shishito-pepper-raw | Shishito pepper | raw | hold | none | No shishito record. |
| third-pass | snow-pea-raw | Snow pea | raw | hold | none | No snow pea record. |
| third-pass | sugar-snap-pea-raw | Sugar snap pea | raw | hold | none | No snap pea record. |
| third-pass | sweet-potato-purple-flesh-raw | Sweet potato, purple flesh | raw | hold | sweet potato records | Purple flesh is not documented. |
| third-pass | turmeric-root-raw | Turmeric root | raw | hold | none | No raw turmeric root record. |
| third-pass | water-chestnut-canned-drained | Water chestnut | canned-drained | hold | none named canned drained | No drained canned water chestnut record. |

## Held items and branded items

This pass did not re-adjudicate or import the 233 held items (Q-018 HELD 48 plus third-pass HELD 185) or the 123 non-USDA-first items (21 branded, 46 manufacturer-first, 77 compound-reference).

FNDDS would help a held generic item only when a named survey record documents the attribute that caused the hold. A few Q-018 juice holds already have named 100% FNDDS juices, including Apple juice, 100%, Grape juice, 100%, and Pineapple juice, 100%. Those records were not reviewed for import here. Many other Q-018 holds are salt, drained, peeled, wild-caught, or formulation gaps. FNDDS cooked vegetables and meats often add salt, so they would not cure a no-added-salt hold. FNDDS does not replace a manufacturer label for a branded SKU, and a branded FNDDS input such as TABASCO or LIFEWAY cannot stand in for a generic profile.

## Pool arithmetic

This dry run attempted all 227 unresolved ids. 6 clear matches are imported separately. 12 stay as unpublished proposals. 209 stay unresolved. Remaining unresolved pool after the import: 221. The 233 held items are unchanged.
