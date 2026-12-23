# Population batch recovery import (#63, Q-018 staples and never-attempted third-pass ids)

This import adds **28 completed profiles** to the curated catalog (473 published before, 501 after). It is a recovery pass over the 23 remaining never-attempted Q-018 unresolved priority-1 staples and the 167 never-attempted third-pass unresolved ids (190 ids). The 19 never-attempted A-lane ids are out of scope. Evidence is from the pinned USDA Foundation 2026-10-29 and SR Legacy 2018-04 bulk files only: both public zips were downloaded to a directory outside the checkout and their archive and extracted-file SHA-256 hashes matched the pins in `scripts/nutrition/researchConfig.ts`. No FDC API call, no API key, no Drive fetch, no production write, and no write-flag flip. Matching used the documented-attributes rubric James adopted in issue #215 on 2026-11-10 (material food-class attributes supported by the record or the USDA naming taxonomy, with no contradiction). Wave 2's stricter title-literal reading was not used. Core identity guards stayed in place: panko is still not breadcrumbs, Dijon is still not yellow mustard, and a superclass or neighboring product is not published as the named identity. 162 ids stay unresolved, with candidates and cures below. Both write flags stay false. There was no Firestore or rules change. The pinned files, the job store, and the staging runs stayed outside the checkout. This report holds no nutrient values beyond aggregate coverage counts.

Related: [wave 1 import](population-batch-w1-import.md) · [wave 2 import](population-batch-w2-import.md) · [A1 evidence matrix](a1-evidence-matrix.md) · [catalog integrity (V4)](catalog-integrity-verification.md) · [research pipeline](research-pipeline.md)

## Scope

After waves 1 and 2, the unresolved pool was 255 and 209 of those ids had never been attempted: 23 Q-018 priority-1 staples, 167 third-pass ids, and 19 A-lane ids. This pass attempted the 23 plus the 167. The A-lane 19 remain never attempted.

| Lane | Attempted | Imported | Still unresolved |
| --- | ---: | ---: | ---: |
| Q-018 never-attempted priority-1 | 23 | 8 | 15 |
| Third-pass never-attempted | 167 | 20 | 147 |
| Total | 190 | 28 | 162 |

## Review rule

Each id was searched against the full pinned files, not the six-candidate research bundle that produced many of the original Q-018 misses. A record was accepted only when the material food-class attributes of the manifest identity are supported by the record or by USDA naming taxonomy, with no contradiction, and when energy, protein, carbohydrate, total fat, and sodium are present (a source zero counts). Foundation was used when it matched as well as SR Legacy and was core-complete. Neighboring products and superclasses stayed unresolved: smoked paprika is not generic paprika, panko is not grated breadcrumbs, Dijon is not yellow mustard, wood ear is not published from cloud ear without a documented synonym, blue mussel is not generic mussel meat, and northern versus spiny lobster is unresolved. Reviewer of record: `grok-63-recovery`.

## Imported profiles (28)

| Manifest id | Source | FDC ID | Description | Coverage |
| --- | --- | --- | --- | --- |
| canola-oil-as-sold | SR 2018-04 | 172336 | Oil, canola | 42/67 |
| beetroot-boiled-drained-without-added-salt | SR 2018-04 | 169146 | Beets, cooked, boiled, drained | 41/67 |
| pinto-bean-dry | SR 2018-04 | 175199 | Beans, pinto, mature seeds, raw (Includes foods for USDA's Food Distribution Program) | 42/67 |
| lentil-brown-or-green-dry | FD 2026-10-29 | 2644283 | Lentils, dry | 16/67 |
| lentil-brown-or-green-boiled-drained-without-added-salt | SR 2018-04 | 172421 | Lentils, mature seeds, cooked, boiled, without salt | 41/67 |
| chicken-breast-skinless-roasted-without-added-fat | SR 2018-04 | 171477 | Chicken, broilers or fryers, breast, meat only, cooked, roasted | 40/67 |
| chicken-thigh-skinless-roasted-without-added-fat | SR 2018-04 | 172388 | Chicken, broilers or fryers, thigh, meat only, cooked, roasted | 43/67 |
| chicken-broth-regular-ready-to-use | SR 2018-04 | 174536 | Soup, chicken broth, ready-to-serve | 39/67 |
| beetroot-raw | FD 2026-10-29 | 2685576 | Beets, raw | 18/67 |
| lychee-raw | SR 2018-04 | 169086 | Litchis, raw | 39/67 |
| pomelo-raw | SR 2018-04 | 167754 | Pummelo, raw | 25/67 |
| mung-bean-dry | SR 2018-04 | 174256 | Mung beans, mature seeds, raw | 41/67 |
| soybean-mature-dry | SR 2018-04 | 174270 | Soybeans, mature seeds, raw | 38/67 |
| kidney-bean-dry | SR 2018-04 | 175193 | Beans, kidney, all types, mature seeds, raw | 39/67 |
| peanut-oil-as-sold | SR 2018-04 | 171410 | Oil, peanut, salad or cooking | 39/67 |
| sugar-confectioners-as-sold | SR 2018-04 | 169656 | Sugars, powdered | 40/67 |
| celeriac-raw | SR 2018-04 | 170400 | Celeriac, raw | 40/67 |
| water-chestnut-raw | SR 2018-04 | 170066 | Waterchestnuts, chinese, (matai), raw | 40/67 |
| mushroom-portobello-raw | SR 2018-04 | 169255 | Mushrooms, portabella, raw | 38/67 |
| clam-meat-raw | SR 2018-04 | 174214 | Mollusks, clam, mixed species, raw | 44/67 |
| clam-meat-cooked-moist-heat | SR 2018-04 | 171975 | Mollusks, clam, mixed species, cooked, moist heat | 34/67 |
| turkey-breast-skinless-raw | SR 2018-04 | 174515 | Turkey, retail parts, breast, meat only, raw | 42/67 |
| turkey-breast-skinless-roasted-without-added-fat | SR 2018-04 | 174516 | Turkey, retail parts, breast, meat only, cooked, roasted | 43/67 |
| turkey-thigh-skinless-raw | SR 2018-04 | 174518 | Turkey, retail parts, thigh, meat only, raw | 42/67 |
| turkey-thigh-skinless-roasted-without-added-fat | SR 2018-04 | 172877 | Turkey, retail parts, thigh, meat only, cooked, roasted | 43/67 |
| sesame-seed-hulled-raw-unsalted | SR 2018-04 | 169412 | Seeds, sesame seed kernels, dried (decorticated) | 41/67 |
| sesame-seed-unhulled-raw-unsalted | SR 2018-04 | 170150 | Seeds, sesame seeds, whole, dried | 40/67 |
| sour-cherry-dried-sweetened | SR 2018-04 | 171708 | Cherries, tart, dried, sweetened (Includes foods for USDA's Food Distribution Program) | 38/67 |

Identity notes carried on the match-table entries: canola oil uses SR 172336 because Foundation 748278 lacks the core fields; boiled beets use the unsalted USDA taxonomy contrast with the with-salt sibling 168506; dry brown or green lentils use Foundation 2644283, with red lentils remaining the separately published 174284; meat-only poultry records are the USDA skinless form; chicken broth uses the same ready-to-serve pattern as the published beef and vegetable broths; raw beetroot uses Foundation 2685576; kidney-bean-dry uses the all-types raw record because the catalog id names no cultivar; tart dried cherry is the USDA name for sour cherry; hulled sesame is the decorticated kernel and unhulled sesame is the whole seed.

All 28 passed the preflight: record present, description verbatim, five core fields present, and no row over the registry per-100 g hard maxima.

## Pipeline record

- **checksums:** Foundation archive `dd414cc9…c579`, extracted `990e7731…58a1`; SR Legacy archive `0fe8ae48…38ef`, extracted `70d4235a…0129`. All four matched the repo pins.
- **run:** service layer on a fresh store outside the checkout, batch `rb-9cf29626eb4aa6118ab27cff`, pass `rp-c512ea5c2deb8011b6a1fe13`, release `2018-04+2026-10-29` (each job stamped with its own match-entry release). Indexes: Foundation 414 of 424 records (the 10 known blocked records reported, not fatal), SR Legacy 7,793 of 7,793. All 190 ids were enqueued: the 28 reviewed ids reached `needs_review`, validated with 0 errors and 0 warnings, and were hash-approved by reviewer `grok-63-recovery`; the 162 unreviewed ids blocked at matching with `match_not_found`.
- **staging:** two staging runs byte-identical (48 files, tree SHA-256 `6f68f31f988ed6eaa3f433af52e9fb7d7ebdd5a010469ea0cdcf7ae59b5c65d2`). A full pipeline rerun created no duplicates (190 jobs, 190 unique job keys before and after), and a post-rerun staging was byte-identical.
- **V4:** combined catalog 501 profiles, 0 defects; `verifyAppendOnly(published, combined)`: **0 defects, preserved = 473, added = exactly the 28 imported ids**; combine rerun identical. The written shipped directory reread with 0 defects.
- **coverage:** 1,876 cells, 1,068 resolved, 808 unknown, 0 unexamined; measured 274, calculated 131, source_reported 550, assumed_zero 113. No core field missing in any imported profile.
- **count pins:** 473 to 501 in `scripts/nutrition/catalogIntegrity.test.ts` and `public/tools/CalorieTracker/nutrition/ingredientCatalog.test.js`.

## Still unresolved (162)

These ids have no reviewed match entry. The deterministic pass blocked every one at matching with `match_not_found`. They stay unresolved and are explicit blocked work.

| Manifest id | Candidates considered | Reason and cure |
| --- | --- | --- |
| rice-jasmine-cooked-in-water-without-added-salt | none | No jasmine rice record exists in either pinned file. Generic white and brown rice records do not document jasmine. Cure: a jasmine-specific record. |
| rice-jasmine-dry | none | No jasmine rice record exists in either pinned file. Cure: a jasmine-specific record. |
| paprika-smoked-dry-ground-or-powdered | SR 171329 (Spices, paprika) | Generic paprika does not document smoking. Cure: a smoked paprika record. |
| butter-browned-retained-fat-and-milk-solids | SR 171314 (Butter, Clarified butter (ghee)) | Ghee is clarified butter; browned butter retains milk solids. Cure: a browned-butter record. |
| cheese-tortellini-cooked-drained-without-added-salt | SR 172094 (Tortellini, pasta with cheese filling, fresh-refrigerated, as purchased) | The only tortellini record is as purchased, not cooked and drained. Cure: a cooked tortellini record. |
| chicken-breast-skinless-poached-without-added-salt | SR 171478 (breast, meat only, cooked, stewed) | Stewed is a different cooking method from poached. Cure: a poached chicken breast record. |
| salmon-pink-with-bones-canned-water-packed-drained | SR 174225 (solids with bone and liquid), 175175 (drained solids), 173724 (drained solids, without skin and bones) | The bone-in record includes liquid; the drained records do not document bones. Cure: a drained bone-in pink salmon record. |
| shrimp-peeled-cooked-moist-heat | SR 175180 (Crustaceans, shrimp, cooked) | The cooked shrimp record does not document peeling. Cure: a peeled cooked shrimp record. |
| trout-steelhead-cooked-dry-heat-without-added-fat | Alaska Native steelhead records only | The only steelhead records are Alaska Native dried or canned forms. Rainbow trout is a different catalog identity. Cure: a cooked steelhead record. |
| trout-steelhead-raw | Alaska Native steelhead records only | No generic raw steelhead record. Cure: a raw steelhead record. |
| chicken-broth-no-added-salt-ready-to-use | SR 171609 (low sodium), 172888 (reduced sodium) | Low-sodium and reduced-sodium broths are not no-added-salt. Cure: a no-salt-added chicken broth record. |
| dashi-kombu-and-bonito-unsalted-ready-to-use | none | No dashi record exists. Cure: a dashi source or label. |
| allulose-crystalline-as-sold | none | No allulose record exists. Cure: a supplemental source or label. |
| erythritol-as-sold | none | No erythritol record exists. Cure: a supplemental source or label. |
| sugar-dark-muscovado-as-sold | SR 168833 (Sugars, brown) | Generic brown sugar is not muscovado. Cure: a muscovado record. |
| sambal-oelek-as-sold | none | No sambal oelek record exists. Cure: a sambal label. |
| soy-sauce-dark-chinese-style-as-sold | SR 174277 (shoyu), 174278 (tamari) | Japanese shoyu and tamari are different soy sauces; dark Chinese soy is not documented. Cure: a dark Chinese soy sauce record or label. |
| sweet-chili-sauce-as-sold | SR 171595 (tomato chili sauce) | Tomato chili sauce is a different product. Cure: a sweet chili sauce label. |
| tahini-dressing-as-sold | tahini paste records | Tahini paste is not tahini dressing. Cure: a dressing record or label. |
| tomato-paste-with-salt-as-sold | SR 170459 (paste, without salt added) already published for the no-salt id | No tomato paste record documents added salt. Cure: a salted tomato paste record. |
| vinegar-rice-unseasoned-liquid-as-sold | distilled, cider, red wine, balsamic vinegars | No rice vinegar record exists. Cure: a rice vinegar record. |
| vinegar-white-wine-liquid-as-sold | SR 172240 (red wine vinegar) | Red wine vinegar is a different product. Cure: a white wine vinegar record. |
| halloumi-as-sold | none | No halloumi record exists. Cure: a halloumi source or label. |
| kefir-plain-whole-milk-as-sold | SR 170904 (LIFEWAY lowfat plain) | The only plain kefir is branded and lowfat. Cure: a generic whole-milk kefir record or label. |
| labneh-plain-whole-milk-as-sold | none | No labneh record exists. Cure: a labneh source or label. |
| light-cream-20-percent-fat-as-sold | SR 170857 (Cream, fluid, light) | The light cream record does not document 20 percent fat. Cure: a 20 percent light cream record. |
| manchego-as-sold | none | No manchego record exists. Cure: a manchego source or label. |
| mascarpone-as-sold | none | No mascarpone record exists. Cure: a mascarpone source or label. |
| milk-powder-whole-as-sold | SR 170876 (with vitamin D), 173454 (without vitamin D) | Fortification is unspecified on the catalog id, and the two whole dry milk records differ on vitamin D. Cure: a fortification decision or a matching record. |
| milk-lactose-free-2-percent-as-sold | lactose-reduced cottage cheese only | No lactose-free 2 percent milk record. Cure: a lactose-free milk record or label. |
| milk-lactose-free-nonfat-as-sold | none matching | No lactose-free nonfat milk record. Cure: a lactose-free milk record or label. |
| milk-lactose-free-whole-as-sold | none matching | No lactose-free whole milk record. Cure: a lactose-free milk record or label. |
| paneer-as-sold | none | No paneer record exists. Cure: a paneer source or label. |
| pepper-jack-as-sold | Monterey jack records | Monterey is not pepper jack. Cure: a pepper jack record. |
| skyr-plain-nonfat-as-sold | none | No skyr record exists. Cure: a skyr source or label. |
| chicken-egg-white-pasteurized-liquid | frozen pasteurized egg records | Only frozen pasteurized egg products exist. Cure: a liquid pasteurized egg-white record. |
| chicken-egg-whole-pasteurized-liquid | frozen pasteurized egg records | Only frozen pasteurized egg products exist. Cure: a liquid pasteurized whole-egg record. |
| potato-starch-dry | SR 168446 (Potato flour) | Potato flour is not potato starch. Cure: a potato starch record. |
| tapioca-starch-dry | tapioca pearl records | Tapioca pearls are not tapioca starch. Cure: a tapioca starch record. |
| dragon-fruit-raw | none | No dragon fruit record exists. Cure: a dragon fruit record. |
| elderberry-cooked-without-added-sugar | raw elderberry if present | No cooked unsweetened elderberry record. Cure: a cooked elderberry record. |
| goldenberry-raw | none | No goldenberry record exists. Cure: a goldenberry record. |
| mangosteen-raw | SR 169090 (canned, syrup pack) | Only canned syrup-pack mangosteen exists. Cure: a raw mangosteen record. |
| peach-canned-in-juice-drained | canned peach solids-and-liquids records | The juice-pack records are solids and liquids, not drained. Cure: a drained juice-pack peach record. |
| pear-canned-in-juice-drained | SR 169119 (water pack, solids and liquids) | No drained juice-pack pear record. Cure: a drained juice-pack pear record. |
| quince-cooked-without-added-sugar | SR 168163 (Quinces, raw) | Only raw quince exists. Cure: a cooked unsweetened quince record. |
| rambutan-raw | SR 168167 (canned, syrup pack) | Only canned syrup-pack rambutan exists. Cure: a raw rambutan record. |
| redcurrant-raw | SR 173964 (Currants, red and white, raw) | The record pools red and white currants. Cure: a redcurrant-specific record. |
| rhubarb-cooked-without-added-sugar | raw and frozen rhubarb; frozen cooked with sugar | No cooked unsweetened rhubarb record. Cure: a cooked unsweetened rhubarb record. |
| emmer-farro-cooked-in-water-without-added-salt | Foundation 2710828 (Farro, pearled, dry, raw), SR 169746 (Spelt, cooked) | Dry farro and cooked spelt are different identities or states. Cure: a cooked farro record. |
| freekeh-dry | none | No freekeh record exists. Cure: a freekeh record. |
| oatmeal-rolled-oats-cooked-in-water-without-added-salt | SR 173905 (cooked regular oats, without salt), Foundation 2346396 (rolled old fashioned, dry) | The cooked record does not document old-fashioned rolled oats. Cure: a cooked rolled-oat record. |
| oatmeal-steel-cut-oats-cooked-in-water-without-added-salt | Foundation 2346397 (steel cut, dry) | Only dry steel-cut oats exist. Cure: a cooked steel-cut oat record. |
| polenta-cooked-in-water-without-added-salt | cornmeal records | Dry cornmeal is not cooked polenta. Cure: a cooked polenta record. |
| rice-arborio-dry | none | No arborio rice record exists. Cure: an arborio record. |
| almond-extract-as-sold | none | No almond extract record exists. Cure: a label. |
| chili-flakes-dried | SR 170932 (cayenne), 171319 (chili powder) | Cayenne and chili powder are different spice products. Cure: a crushed chili flake record. |
| chinese-five-spice-dry-ground-or-powdered | none | No five-spice record exists. Cure: a five-spice record or label. |
| curry-leaves-fresh | none | No curry leaf record exists. Cure: a curry leaf record. |
| garam-masala-dry-ground-or-powdered | none | No garam masala record exists. Cure: a garam masala record or label. |
| gochugaru-dried | none | No gochugaru record exists. Cure: a gochugaru record or label. |
| italian-herb-seasoning-dry-ground-or-powdered | Italian dressing and restaurant dishes | No Italian herb seasoning record. Cure: a seasoning record or label. |
| mint-dried | SR 172239 (Spearmint, dried), peppermint records | The catalog id does not distinguish spearmint from peppermint. Cure: a mint-species decision or a generic mint record. |
| mint-fresh | SR 173475 (Spearmint, fresh), 173474 (Peppermint, fresh) | Spearmint and peppermint are both present; the catalog id names neither. Cure: a mint-species decision. |
| mustard-brown-whole-dried-seed | SR 170929 (mustard seed, ground) | Only ground mustard seed exists. Cure: a whole brown mustard seed record. |
| mustard-yellow-whole-dried-seed | SR 170929 (mustard seed, ground) | Only ground mustard seed exists. Cure: a whole yellow mustard seed record. |
| oregano-fresh | dried oregano records | Only dried oregano exists. Cure: a fresh oregano record. |
| paprika-sweet-dry-ground-or-powdered | SR 171329 (Spices, paprika) | Generic paprika does not document sweet versus hot. Cure: a sweet paprika record. |
| sage-fresh | dried sage records | Only dried sage exists. Cure: a fresh sage record. |
| shiso-fresh | none | No shiso record exists. Cure: a shiso record. |
| star-anise-dry-ground-or-powdered | anise seed records | Anise seed is not star anise. Cure: a star anise record. |
| sumac-dry-ground-or-powdered | none | No sumac record exists. Cure: a sumac record. |
| tarragon-fresh | dried tarragon records | Only dried tarragon exists. Cure: a fresh tarragon record. |
| vanilla-bean-dried | vanilla extract records | Extract is not the dried bean. Cure: a vanilla bean record. |
| za-atar-dry-ground-or-powdered | none | No za'atar record exists. Cure: a za'atar record or label. |
| cannellini-bean-boiled-drained-without-added-salt | Foundation 2644281 (dry), 2644287 (canned, sodium added) | No boiled unsalted cannellini record. Cure: a cooked cannellini record. |
| lentil-black-dry | generic lentil records | Generic lentils are the brown-or-green identity; black lentils are separately named. Cure: a black lentil record. |
| lupini-beans-brined-and-drained-as-sold | raw and boiled lupin records | No brined lupini record. Cure: a brined lupini record. |
| seitan-plain-as-sold | SR 168147 (Vital wheat gluten) | Vital wheat gluten is not prepared seitan. Cure: a seitan record or label. |
| bacon-pan-fried-drained | bacon records that do not document pan-fried drained | No matching pan-fried drained bacon record under the catalog state. Cure: a matching bacon record. |
| chorizo-mexican-style-pan-fried-drained | cured chorizo records | No Mexican-style pan-fried drained chorizo record. Cure: a matching chorizo record. |
| chorizo-mexican-style-raw | cured chorizo records | No raw Mexican-style chorizo record. Cure: a matching chorizo record. |
| pancetta-as-sold | none | No pancetta record exists. Cure: a pancetta record. |
| pepperoni-as-sold | pepperoni pizza records | No plain pepperoni record. Cure: a pepperoni record. |
| pork-belly-roasted-without-added-fat | raw pork belly records | No roasted pork belly record. Cure: a roasted pork belly record. |
| pork-sausage-fresh-raw | cooked or branded sausage records | No matching fresh raw pork sausage record. Cure: a matching sausage record. |
| pork-sparerib-meat-boneless-raw | bone-in sparerib records | Boneless sparerib meat is not documented. Cure: a boneless sparerib record. |
| pork-sparerib-meat-boneless-roasted-without-added-fat | bone-in sparerib records | No boneless roasted sparerib record. Cure: a matching record. |
| prosciutto-as-sold | none | No prosciutto record exists. Cure: a prosciutto record. |
| mushroom-porcini-dried | none | No porcini record exists. Cure: a porcini record. |
| mushroom-wood-ear-dried | SR 168581 (Cloud ears, dried), 169237 (Jew's ear, raw) | Cloud ear is a related Auricularia name, but the dried record does not document wood ear, and the Jew's ear record is raw. Cure: a dried wood-ear record or a documented synonym decision. |
| truffle-black-raw | candy truffle records | No black truffle fungus record. Cure: a truffle record. |
| truffle-white-raw | candy truffle records | No white truffle fungus record. Cure: a truffle record. |
| peanut-butter-unsalted-no-added-sugar-as-sold | SR 172470 (without salt) and sweetened peanut butters | The unsalted record does not document no added sugar. Cure: an unsalted no-sugar-added peanut butter record. |
| duck-fat-as-sold | none | No duck fat record exists. Cure: a duck fat record. |
| sesame-oil-toasted-as-sold | SR 171016 (Oil, sesame, salad or cooking) | Toasting is not documented. Cure: a toasted sesame oil record. |
| goat-lean-cooked-without-added-fat | goat records that do not document lean cooked | No matching lean cooked goat record. Cure: a matching goat record. |
| goat-lean-raw | goat records that do not document lean raw | No matching lean raw goat record. Cure: a matching goat record. |
| rabbit-lean-cooked-without-added-fat | rabbit records that do not document lean cooked | No matching lean cooked rabbit record. Cure: a matching rabbit record. |
| rabbit-lean-raw | rabbit records that do not document lean raw | No matching lean raw rabbit record. Cure: a matching rabbit record. |
| venison-lean-cooked-without-added-fat | venison records that do not document lean cooked | No matching lean cooked venison record. Cure: a matching venison record. |
| cheese-ravioli-cooked-drained-without-added-salt | as-purchased ravioli records | No cooked drained ravioli record. Cure: a cooked ravioli record. |
| mung-bean-glass-noodles-cooked-drained-without-added-salt | SR 174258 (dehydrated cellophane noodles) | Only the dry noodle exists. Cure: a cooked glass-noodle record. |
| pasta-rice-corn-blend-gluten-free-dry | rice or corn pasta records separately | No rice-corn blend gluten-free pasta record. Cure: a matching pasta record or label. |
| potato-gnocchi-cooked-drained-without-added-salt | none | No gnocchi record exists. Cure: a gnocchi record. |
| ramen-noodles-plain-without-seasoning-dry | seasoned ramen records | No plain unseasoned dry ramen record. Cure: a plain ramen record. |
| rice-paper-wrappers-as-sold | none | No rice paper record exists. Cure: a rice paper record. |
| shirataki-noodles-ready-to-eat-drained | none | No shirataki record exists. Cure: a shirataki record. |
| udon-noodles-cooked-drained-without-added-salt | none | No udon record exists. Cure: an udon record. |
| duck-breast-meat-and-skin-raw | duck records that do not document breast meat and skin | No matching raw duck breast with skin record. Cure: a matching duck record. |
| duck-leg-meat-and-skin-raw | duck records that do not document leg meat and skin | No matching raw duck leg with skin record. Cure: a matching duck record. |
| ground-turkey-99-percent-lean-1-percent-fat-pan-browned-drained-raw-formulation-99-1 | 93/7 ground turkey records | No 99/1 ground turkey record. Cure: a 99/1 record or label. |
| ground-turkey-99-percent-lean-1-percent-fat-raw-raw-formulation-99-1 | 93/7 ground turkey records | No 99/1 raw ground turkey record. Cure: a 99/1 record or label. |
| quail-meat-and-skin-roasted-without-added-fat | quail records that do not document roasted meat and skin | No matching roasted quail record. Cure: a matching quail record. |
| lobster-meat-cooked-moist-heat | SR 174209 (northern, cooked), 172009 (spiny, cooked) | Northern and spiny lobster are separate species records; the catalog id names neither. Cure: a species decision. |
| lobster-meat-raw | SR 174208 (northern, raw), 174211 (spiny, raw) | Northern and spiny lobster are separate species records; the catalog id names neither. Cure: a species decision. |
| mussel-meat-cooked-moist-heat | SR 174217 (Mollusks, mussel, blue, cooked, moist heat) | Only blue mussel is documented; the catalog id is generic mussel meat. Cure: a mixed-species mussel record or a species decision. |
| mussel-meat-raw | SR 174216 (Mollusks, mussel, blue, raw) | Only blue mussel is documented; the catalog id is generic mussel meat. Cure: a mixed-species mussel record or a species decision. |
| squid-cooked-moist-heat | SR 171982 (fried), 174223 (raw) | Fried and raw squid are different states; moist-heat cooked squid is absent. Cure: a moist-heat squid record. |
| dulse-dried | none | No dulse record exists. Cure: a dulse record. |
| kelp-noodles-ready-to-eat-drained | SR 168457 (Seaweed, kelp, raw) | Raw kelp is not kelp noodles. Cure: a kelp noodle record or label. |
| kombu-dried | SR 168457 (Seaweed, kelp, raw) | Raw kelp is not dried kombu. Cure: a dried kombu record. |
| kombu-rehydrated-drained | SR 168457 (Seaweed, kelp, raw) | Raw kelp is not rehydrated kombu. Cure: a rehydrated kombu record. |
| nori-dried | SR 168458 (Seaweed, laver, raw) | Raw laver is not dried nori. Cure: a dried nori record. |
| sea-lettuce-dried | none | No sea lettuce record exists. Cure: a sea lettuce record. |
| wakame-dried | SR 170496 (Seaweed, wakame, raw) | Only raw wakame exists. Cure: a dried wakame record. |
| chicken-bone-broth-ready-to-use | chicken broth records | Broth is not bone broth. Cure: a bone broth record or label. |
| dashi-granules-concentrated-dry | none | No dashi granule record exists. Cure: a label. |
| vegetable-bouillon-concentrated-dry | vegetable broth records | Ready-to-serve broth is not dry bouillon. Cure: a vegetable bouillon record. |
| vegetable-broth-no-added-salt-ready-to-use | regular and reduced-sodium vegetable broth | No-added-salt vegetable broth is not documented. Cure: a no-salt-added vegetable broth record. |
| date-syrup-as-sold | date fruit records | No date syrup record. Cure: a date syrup record or label. |
| dextrose-as-sold | none matching | No dextrose record. Cure: a dextrose record. |
| glycerol-food-grade-as-sold | none | No food-grade glycerol record. Cure: a glycerol record. |
| invert-sugar-syrup-as-sold | none | No invert syrup record. Cure: an invert syrup record. |
| isomalt-as-sold | none | No isomalt record. Cure: an isomalt record. |
| lactitol-as-sold | none | No lactitol record. Cure: a lactitol record. |
| lactose-as-sold | none matching | No lactose record. Cure: a lactose record. |
| maltitol-as-sold | none | No maltitol record. Cure: a maltitol record. |
| maltose-as-sold | none | No maltose record. Cure: a maltose record. |
| mannitol-as-sold | none | No mannitol record. Cure: a mannitol record. |
| rice-syrup-as-sold | none | No rice syrup record. Cure: a rice syrup record. |
| sorbitol-as-sold | none matching | No sorbitol record. Cure: a sorbitol record. |
| sugar-coconut-as-sold | none | No coconut sugar record. Cure: a coconut sugar record. |
| sugar-demerara-as-sold | none | No demerara record. Cure: a demerara record. |
| sugar-light-muscovado-as-sold | none | No muscovado record. Cure: a muscovado record. |
| xylitol-as-sold | none | No xylitol record. Cure: a xylitol record. |
| anaheim-pepper-raw | none | No Anaheim pepper record. Cure: an Anaheim record. |
| artichoke-heart-canned-drained | globe artichoke cooked records | No canned drained artichoke heart record. Cure: a canned artichoke heart record. |
| artichoke-heart-oil-packed-drained | globe artichoke cooked records | No oil-packed artichoke heart record. Cure: an oil-packed record or label. |
| beetroot-pickled-drained | SR 170480 (pickled, solids and liquids) | The pickled record is solids and liquids, not drained. Cure: a drained pickled beet record. |
| cassava-cooked-without-added-fat | SR 169985 (Cassava, raw) | Only raw cassava exists. Cure: a cooked cassava record. |
| delicata-squash-raw | none | No delicata record. Cure: a delicata record. |
| escarole-raw | SR 168413 (cooked, boiled, drained) | Only cooked escarole exists. Cure: a raw escarole record. |
| habanero-pepper-raw | none | No habanero record. Cure: a habanero record. |
| kabocha-squash-raw | none | No kabocha record. Cure: a kabocha record. |
| romanesco-raw | none | No romanesco record. Cure: a romanesco record. |
| shishito-pepper-raw | none | No shishito record. Cure: a shishito record. |
| snow-pea-raw | SR 170010 (Peas, edible-podded, raw) | Edible-podded peas are a superclass of snow and snap peas. Cure: a snow-pea-specific record. |
| sugar-snap-pea-raw | SR 170010 (Peas, edible-podded, raw) | Edible-podded peas are a superclass of snow and snap peas. Cure: a snap-pea-specific record. |
| sweet-potato-purple-flesh-raw | orange-flesh sweet potato records | Purple flesh is not documented. Cure: a purple sweet potato record. |
| turmeric-root-raw | SR 172231 (Spices, turmeric, ground) | Ground turmeric is not the raw root. Cure: a fresh turmeric root record. |
| water-chestnut-canned-drained | SR 170067 (canned, solids and liquids) | The canned record is solids and liquids, not drained. Cure: a drained canned water chestnut record. |

## Pool arithmetic

This pass imported 8 Q-018 ids and 20 third-pass ids. Remaining unresolved pool: 255 − 28 = 227 (A lane 30, Q-018 33, third pass 164). Never-attempted remainder: the 19 A-lane ids. The 233 adjudication-held items are a separate pool and were not in this pass.

