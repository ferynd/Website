# CalorieTracker — Completed Archive

Compact merged history for `public/tools/CalorieTracker/`. Read only for reconciliation, regression investigation, or historical review. Detailed rationale remains in the implementation commits/PRs.

## Completed items

- [x] **#1 XSS via user-named foods** — escaped/DOM-safe rendering; merged `9fbc6d1`.
- [x] **#2 Nutrient input maximum bounds** — HTML and runtime clamps; merged `716326e`.
- [x] **#3 Date-change race** — stale handler token guard; merged `9fbc6d1`.
- [x] **#4 Silent Firestore load failures** — retry and persistent error state; merged `716326e`.
- [x] **#5 Narrow tab overflow** — scroll affordance and compact spacing; merged `ca9a264`.
- [x] **#6 TDEE/imputation plausibility floors** — raised and centralized; merged `ca9a264`.
- [x] **#7 EWMA smoothing rationale** — documented trade-off; merged `6ec05bd`.
- [x] **#8 PAL range rationale** — WHO/IOM basis documented; merged `6ec05bd`.
- [x] **#9 Water-regression minimum days** — reduced to 14; merged `6ec05bd`.
- [x] **#10 True-up reference source visibility** — surfaced fallback source; merged `6ec05bd`.
- [x] **#11 Sodium CDRR versus UL** — corrected labels and warnings; merged `6ec05bd`.
- [x] **#12 Body-fat plausibility warnings** — tiered validation; merged `6ec05bd`.
- [x] **#13 Carb-floor warning** — surfaced infeasible macro state; merged `6ec05bd`.
- [x] **#14 Paste-staging duplicates** — confirmation guard and tests; merged `dc02f4f`.
- [x] **#15 Sync/offline expectation** — dismissible notice; merged `dc02f4f`.
- [x] **#16 Delete undo** — deferred write with rollback; merged `dc02f4f`.
- [x] **#17 Banking math extraction** — pure engine and tests; merged `c4661db`.
- [x] **#18 Dead legacy functions** — removed; merged `c4661db`.
- [x] **#19 Import-cycle review** — one-directional dependency graph verified; merged `c4661db`.
- [x] **#20 Quantity coercion duplication** — shared helper; merged `c4661db`.
- [x] **#21 Firestore/UI naming boundary** — normalized camelCase UI model; merged `c4661db`.
- [x] **#22 Tab arrow-key navigation** — roving tabindex; merged `ea11d84`.
- [x] **#23 Dark-theme muted contrast** — token raised; merged `ea11d84`.
- [x] **#24 Nutrient status color-only issue** — text badges; merged `ea11d84`.
- [x] **#25 Form error descriptions** — `aria-describedby`/alerts; merged `ea11d84`.
- [x] **#26 Mobile calorie KPI prominence** — remaining-calorie summary; merged `5f8d8a0`.
- [x] **#27 Responsive chart height** — fluid clamp; merged `5f8d8a0`.
- [x] **#28 320px modal safety** — responsive sizing; merged `5f8d8a0`.
- [x] **#29 Mobile nutrient-form height** — expanded viewport allowance; merged `5f8d8a0`.
- [x] **#30 Empty states** — improved guidance; merged `5f8d8a0`.
- [x] **#31 Save confirmation** — reusable feedback state; merged `5f8d8a0`.
- [x] **#32 Chart.js upgrade** — moved to 4.5.0; merged `29c2c2f`.
- [x] **#33 Theme-aware chart tooltips** — tokenized; merged `635a289`.
- [x] **#34 Auto-target apply flow** — action moved before detail; merged `13bc5d5`.
- [x] **#35 Exercise advanced fields** — progressive disclosure; merged `13bc5d5`.
- [x] **#36 Inline food quantity** — synchronized input; merged `c979880`.
- [x] **#37 Initial-load skeletons** — replaced spinner; merged `13bc5d5`.
- [x] **#38 Number-input spinners** — visually removed; merged `635a289`.
- [x] **#39 Activity-level icons** — compact visual choices; merged `635a289`.
- [x] **#40 Null-UL explanations** — documented with #11; merged `635a289`.
- [x] **#41 Fluid typography** — responsive type utilities; merged `d2aeb0a`.
- [x] **#42 PWA support** — manifest, icons, service worker; merged `29c2c2f`.
- [x] **#43 Saved-food CSV import** — RFC 4180 parser and clamps; merged `29c2c2f`.
- [x] **#44 Details chevrons** — CSS marker; merged `d2aeb0a`.
- [x] **#45 Documentation checklist** — contribution gate; merged `d2aeb0a`.
- [x] **#46 Stale current-weight notice** — projected estimate and age-aware messaging; merged `be6d028`.
- [x] **#47 Today macro summary redesign** — compact sticky overview; merged `2de2407`.
- [x] **#48 Expandable target statement** — TDEE-to-target breakdown; merged `bcb139b`, follow-up `dbd2509`.
- [x] **#49 Vacation/low-log quick estimate** — presets and custom mode; merged `200a37b`.
- [x] **#50 Shared chart date range** — presets/custom across charts; merged `df2b0af`.
- [x] **#51 Corrections & Gaps tab** — separated from Energy; merged `ffe15a9`.
- [x] **#52 Recorded/corrected/trend chart** — range-aware and corrected; merged `9520e8d`.
- [x] **#53 Dynamic nutrient bounds** — lower/upper positions and UL marker; merged `9520e8d`.
- [x] **#54 Long-form explanation disclosures** — collapsed by default; merged `ffe15a9`.
- [x] **#55 Larger-gap imputation rigor** — pre/post evidence and reference isolation; merged `e3eed75`, follow-up `11a2a37`.
- [x] **#56 Vacation-day true-up eligibility** — estimate-safe correction flow; merged `e3eed75`, follow-up `11a2a37`.
- [x] **#57 Mobile narrow-viewport pass** — six-tab, macro, target, date-range, and settings wrapping fixes; 584 tests; merged `649bf26`.
- [x] **#58 Large-import performance** — map-based averages, allocation reduction, table cap, chart density limits; 584 tests; merged `649bf26`.

## Preserved calculation invariants

Energy density, Mifflin-St Jeor, Cunningham, PAL ranges, DRI tables, Compendium METs, centered-window true-up, 10% trimmed mean, protein-basis priority, confidence thresholds, and fat floor were previously verified and should not regress without explicit product review.

## #59 — nutrition contract and research queue

- [x] **Record the requested workflow and population plan.**
  > Resolved: workflow contract, 1,114-entry research queue (all queued, no nutrition values), and population playbook; checks: JSON/IDs/enums/links/dispatch, diff check, independent review; merged: 49cabd2 (PR #179; the recorded branch commit 7f1900a was squash-merged), amended by 1a0f8bd (PR #181, cost-free assistant packets); residual risk: the AI/input plan was superseded on 2026-11-06 by the external-assistant ingredient-import architecture (see the active backlog's decisions and [assistant contracts](../docs/nutrition/assistant-contracts.md)); runtime work remains #60 onward.

## #60 Part A — nutrient contracts and lossless parsing

- [x] **Implement the versioned registry and quality-aware imports/exports, readers first.**
  > Resolved: shared nutrient registry, anchored parser, quality/null handling, fingerprint compatibility, v1-identical writes with v2 overwrite protection, recipe readers/detail, `nutritrack-v3`, and a built/unrun census; checks: baseline acceptance reverified in #61 tracker (664/19) and root (1947/99) suites, registry/parsing/golden/fingerprint tests; prior PR acceptance records lint/build/contract/docs and rules passes; merged: 326a748 (PR #185); residual risk: v2 food/day writes remain disabled and production census/backup/enablement/deploy remain open as #60 Part B. No historical rewrite or production data action was required for Part A.

## #64 Part A — full nutrient calculation

- [x] **Calculate every registry nutrient deterministically.**
  > Resolved: shared calculate.js scales stored nutrients, keeps unknown distinct from zero, and computes weighted fiber, adjusted carbs, and FODMAP equivalents; recipe scaling uses scalePerBasis; checks: tracker 1092, root 2014, API 43, lint, build, and all 10 GitHub CI checks; one Grok 4.7 review approved the final head; merged: df864e1 (PR #191); residual risk: fitting and snapshot saving remain #65 and #64 Part B. No production write.

## #69 — Ingredient Library

- [x] **Ship library search, review, and staged research.**
  > Resolved for this slice only: shared search and review, distinct field and conversion gaps, and research packets that stay staged. `commitLibraryEdit()` returns `writes_disabled`. The library tab has no add or edit action. Checks recorded on the PR: tracker 1105, root 2015, lint, build, and 10 GitHub CI checks; one Grok 4.7 review approved the final head; merged: 497f941 (PR #196). Add, edit, and save of private profiles are not closed; they remain active as #69 Part B and need James's approval with #61 Part B. Affected meals stay deferred until #64 Part B. An override variant with no identity is not discovered by private search without a new index. No production write.

## #65 — quantity fitting

- [x] **Fit estimated grams to eligible known facts.**
  > Resolved: shared fit.js moves only estimated quantities, calls calculateMeal, and flags non-unique or infeasible fits; Codex findings were fixed before the recorded head; checks recorded on the PR: tracker 1102, root 2015, lint, build, and 10 GitHub CI checks; one Grok 4.7 review approved the final head; merged: 8122694 (PR #195); residual risk: the search is deterministic and not a global-optimality proof. Production saving stayed off.

## #70 — tracker Import workspace

- [x] **Orchestrate import, match, resolve, calculate, and review in the tracker.**
  > Resolved: the Import tab reuses #61 matching, #62 packets, #64 calculation, #66 resolution, and #67 parsing; Codex findings on the first heads were fixed before merge; fitting was still off in that PR; checks recorded on the PR: tracker 1098, root 2015, API 43, lint, build, and 10 GitHub CI checks; one Grok 4.7 review approved the final head; merged: 91241f3 (PR #194); residual risk: official lookup does not contact a food database, and localStorage drafts are not an access-control boundary. Production saving stayed off.

## #66 — missing-ingredient resolution

- [x] **Make database reuse and the missing-ingredient ladder clear.**
  > Resolved: shared resolution ladder batches missing profiles separately from missing fields, pins field gaps to the matched revision, and builds one #62 packet; fit panel and library links stay off; checks recorded on the PR: tracker 1095, root 2015, API 43, lint, build, and all 10 GitHub CI checks; one Grok 4.7 review approved the final head; merged: 848d3ac (PR #192); residual risk: the tracker screen that hosts the ladder is #70, and production profile writes remain Part B. No production write.

## #67 — ingredient-list import

- [x] **Import assistant-prepared ingredient lists.**
  > Resolved: ingredient-list v1 and paste parsing, frozen corrections, saved-meal/recipe/legacy adapters, and #61 reconcile; Codex findings from the first review were fixed before merge; checks: tracker 1086, root 2013, API 43, lint, production build, and all 10 GitHub CI checks; one independent Grok 4.7 review approved the final head; merged: f3ff0c7 (PR #190); residual risk: semantic paste failures still report a JSON path, and a tail warning can miss a wide tail-line upper bound. No calculation, research, network, or production write.

## #62 — shared research pipeline

- [x] **Implement one research pipeline for bulk population, library research, and meal gaps.**
  > Resolved: shared state/preparation vocabulary plus research request/response v1, two-phase adapters, `awaiting_response`, verification, owner-scoped IndexedDB, curated/manual/label/FDC adapters with no live use, staging, coverage, and dry-run `packet`/`import-packet`; checks recorded on the PRs: tracker, root, API, lint, build, ci:contract, ci:docs, unchanged rules, empty curated manifest; merged: ffe83a6 (PR #188) and 91e10ad (PR #189); residual risk: live pins, credentials, and curated publication remain #62 Part B and require explicit approval. Both write flags stay false and the curated manifest stays at zero profiles. See [research-pipeline.md](../docs/nutrition/research-pipeline.md).

## #72 — yield without scaling nutrients by water

- [x] **Separate raw weight, cooked weight, water, fat, and retention.**
  > Resolved: water loss or gain no longer scales nutrients; the raw total still constrains the sum; serving-weight facts use cooked mass; absorbed or discarded fat and retention are explicit and counted once; `yieldRetention` above 1 is kept; a declared cooked total the fit cannot reach is flagged `cooked_total`; JSON export nests `line.yield`; `.d.ts` declare version 2. Two fix rounds (Grok, then Codex) were fixed before merge. Checks: nutrition 516, tracker 1132, root 2015, `tsc` on the changed `.d.ts`, ci:docs, ci:contract, and green CI; roasted-meat, boiled-pasta, baking, sauce-fat, and mixed-dish regressions pass on `main`. The final review was an orchestrator review disclosed on the PR. Merged: b66786c (PR #200, supersedes #199). Residual risk: none known. Both write flags stayed false; no production write.

## #73 — research evidence on the applied draft

- [x] **Stop dropping provenance when a research response is applied.**
  > Resolved: applied nutrients keep the full validated field plus `requestId`; each item keeps `researchEvidence` per request (sources with version, publishedAt, accessedAt; unresolved; assumptions; `unverified`); null stays unknown; revision-draft sources keep `publishedAt`; no profile is written. Checks: nutrition 522, tracker 1138, root 2015, ci:docs, and green CI; the #73 evidence tests pass on `main`. The final review was an orchestrator review disclosed on the PR because external reviewers were unavailable. Merged: 95f959e (PR #201). Residual risk: `researchEvidence` from an earlier request stays on the item after a later response replaces those fields, so stale evidence can remain until a follow-up (or #69 Part B review/save) prunes or marks it. Saving the revision stays #69 Part B.

## #74 — honest official lookup status

- [x] **Record an official result only after a lookup runs.**
  > Resolved: `lookupWorkspace()` and `researchLibraryFields()` record `not_performed` (adapter `none`, release null) instead of a fabricated `not_found`; a caller attempt cannot claim `not_found` or `resolved` through the workspace; `lookupOfficial()` keeps the pinned curated release only for genuine `resolved`/`not_found` attempts and rejects unknown outcomes; packet `triedSources` carry release null for `not_performed`; the research-packet ladder still opens; the Import button reads "Skip official lookup (not enabled)". Checks: nutrition 530, tracker 1146, root 2015, ci:docs, and green CI; the `not_performed` tests pass on `main`. The final review was an orchestrator review disclosed on the PR because the Codex connector reported its code review usage limit reached. Merged: bd6d56f (PR #202). Residual risk: none known. No live call; both write flags stayed false; no production write. A live USDA or manufacturer lookup stays #62 Part B.

## #78 — beta import tab and explicit diary add

- [x] **Make the new flow obviously separate from Today.**
  > Resolved: the tab button and panel heading read `Ingredient Import (Beta)` and Library stays its own tab; a cancel or failed import action shows "Your existing foods and diary were not changed." from the shared `WORKSPACE_UNCHANGED_NOTICE`; a `Return to Today` button calls `activateTab('today')`; the save reason says the meal was not logged to the diary (`logged: false`, `committed: false`, export unchanged); no cache bump because HTML and JS are network-first. Checks: nutrition 534, tracker 1150, root 2015, ci:docs, and green CI; the label, notice, and Return to Today button are on `main`. The final review was an orchestrator review disclosed on the PR because the Codex connector reported its code review usage limit reached. Merged: e93190e (PR #203). Residual risk: none known. Both write flags stayed false; no production write.

## #75 — nutrition docs and cached-client compatibility

- [x] **Finish the compatibility notes that this review does not close.**
  > Resolved: docs-only compatibility notes. A Cached-client compatibility section in the ingredient store release runbook distinguishes implemented, tested, deployed, and populated; the write-enable cache is a new name after `nutritrack-v5`; saved-food writes are described with the newer-schema transaction guard; diary `setDoc` replacement is described as unprotected until #60 Part B adds a transactional guard; no doc claims cached clients cannot drop newer diary fields; no code changed. Checks: ci:docs and green CI. The final review was an orchestrator review disclosed on the PR because the Codex connector is at its code review usage limit. Merged: 7700351 (PR #204). Residual risk: none known.

## #69 Part B — private library saves (branch implementation)

- [x] **Add, edit, and save owner-private ingredient profiles (branch implementation, writes off).**
  > Resolved: draft building and the commit path for private library saves. `buildLibraryDraft()` builds a validated revision draft from a staged manual, label, or applied #73 research edit; unpatched fields keep value, quality, and provenance; per-field source, unit, status, uncertainty, confidence, comparator, derivation, source version, and dates are kept; anything unrepresentable is reported in `unrepresented`. `commitLibraryEdit()` saves the next revision or a private override through the ingredient store, returns `revision_conflict` with the draft in the pending-save outbox, and stays `writes_disabled` with the flag off. Research passes the reviewed ref, revision, and missing fields; one "Save to my library" button says writes are off. Tests use the mocked flag and the fake port only. Checks: nutrition 543, tracker 1159, root 2015, `tsc` on `library.d.ts`, ci:docs, and green CI. The final review was an orchestrator review disclosed on the PR because the Codex connector is at its code review usage limit. Merged: 50c3076 (PR #205). Residual risk: production save remains gated on #61 Part B and #79; `INGREDIENT_STORE_WRITES_ENABLED` and `NUTRIENT_V2_WRITES_ENABLED` both stay false; no rules change and no production write. The affected-meals view stays deferred; #64 Part B supplies its reference data.

## #64 Part B — meal snapshots (branch implementation)

- [x] **Persist meal/recipe versions and connect them to saved foods and diary entries (branch implementation, writes off).**
  > Resolved: meal snapshots and a port-injected meal store. `buildMealSnapshot()` freezes a reviewed workspace into a hash-stamped meal record: lines pinned to profile ref, revision, and hash (or a saved meal version for a nested recipe, counted once), quantities with unit, basis, and ranges, #72 preparation and yield, known facts apart from calculated totals, fit, provenance, and versions; unpinned lines are blockers; cycles and stale calculations are refused. `createMealStore()` versions, dedupes an identical hash, conflicts on a stale base with the save kept in the pending-save outbox, and leaves no partial record on failure. `commitWorkspaceMeal()` returns exactly `saveWorkspace()` while save is off. Pure diary entry builder, re-portioning, `planDiaryMealAdd()` with `stale_day`, flat-item reader, and new-data check; export/import round trip; `referencesForIngredient()`. UI unchanged. Tests use the mocked flag and the fake port only. Checks: nutrition 554, tracker 1170, root 2015, `tsc --strict` on the new `.d.ts`, ci:docs, ci:contract, and green CI. The final review was an orchestrator review disclosed on the PR because the Codex connector is at its code review usage limit. Merged: 91b1bf9 (PR #206). Residual risk: production meal save remains gated on #61 Part B and #79; `INGREDIENT_STORE_WRITES_ENABLED` and `NUTRIENT_V2_WRITES_ENABLED` both stay false; no rules change, no diary-service change, and no production write.

## #76 — priority-1 dry-run pilot (pinned local fixtures only)

- [x] **Report a priority-1 pilot without importing it.**
  > Resolved: offline dry-run runner and aggregate-only report from pinned local fixtures only: attempted 253 priority-1 ids, matched 2 through the synthetic reviewed match table, validated 1, failed validation 1 (source-strategy conflict), 251 unresolved as `unresolved_no_pinned_local_source` (no lookup ran, never `not_found`); the 3 malformed fixtures counted as validation failures; per-field status, gap, and uncertainty counts reconcile to the 253 ids; the report contains no catalog id, food name, or nutrient value. Checks: dry-run 11, root 2026, tracker 1170, ci:docs, ci:contract, and green CI. The final review was an orchestrator review disclosed on the PR because the Codex connector is at its code review usage limit. Merged: 07fcb25 (PR #207, final head 09abb53). Residual risk: no live retrieval or catalog import; live FDC or manufacturer requests stay #62 Part B and catalog import stays #63, both approval-gated. Writes performed 0; catalog and production match table byte-identical; both write flags stayed false.

## #80 — read-only census script fix

- [x] **Make `nutrientCensus.ts` runnable and retryable without printing private data.**
  > Resolved: auth always uses `applicationDefault()`: a set GOOGLE_APPLICATION_CREDENTIALS is used as is; otherwise an existing Firebase CLI login is staged as an authorized_user JSON file (0600, fresh 0700 temp directory) that GOOGLE_APPLICATION_CREDENTIALS points at for this process only, removed and restored in a finally on success, failure, or a throw; otherwise plain ADC. Fix round 1 replaced `refreshToken()`, whose non-implicit credential Firestore rejects. Auth runs before the output directory is created, so a failed auth leaves no directory and the retry runs; a `vite-node` launch reaches `main()`; output stays aggregates only and inside-checkout output is refused before auth. Checks: census 20, root 2042, ci:docs, ci:contract, and green CI. The final review was an orchestrator review disclosed on the PR because the Codex connector is at its code review usage limit. Merged: 7990d39 (PR #208, final head f8e15ca). Residual risk: not run against production by an agent; the 2026-11-09 REST backup remains ineligible as a migration copy; both write flags stayed false.

## #77 — lossless conversion of flat saved foods

- [x] **Count flat foods that can convert without loss or invention.**
  > Resolved: `conversionAnalysis.ts` gives a per-food verdict (clean, or blocked with reason codes), a serving-basis classifier, and an aggregate summarizer; the round trip runs through the site's own `readNutrientFields` and `toV2Fields`. The CLI reads a foods-only extract outside the checkout (in-checkout paths refused, including through a symlink) and prints aggregate counts only. The [conversion report](../docs/nutrition/conversion-report.md) quotes the orchestrator's 2026-11-10 run with the committed CLI: 191 foods, all v1; 191 clean, 0 blocked; 4,584 stored legacy values identical after the round trip; all detail values null; basis weight 92 / count-unit 30 / other 36 / none 33. The report holds no path, food name, id, or nutrient value; the per-food validation file went to James privately. Checks: conversion analysis 53 synthetic-fixture tests, and all 10 required CI checks green. The final review was an orchestrator review disclosed on the PR because the Codex connector is at its code review usage limit. Merged: 9ac5aed (PR #209, final head aacf7eff9aabc38de16fdfbc5659f47594a4b964). Residual risk: the #60 Part B production conversion still waits for James's confirmation that his validation passed; no document rewritten; both write flags stayed false.

## #61 Part A — ingredient identities, revisions, and conversions

- [x] **Implement ingredient identities, variants, sources, and revisions (Part A).**
  > Resolved: versioned identities/variants/revisions/conversions, variant-aware matching, empty curated catalog, owner-scoped IndexedDB profile cache, recipe dual-read links, rules source (not deployed), census script (not run), docs; both write flags remain false; checks: tracker 755, root 1982, rules 215, lint/build/ci:contract/ci:docs/diff pass, as recorded in PR #186; merged: 3843254 (PR #186); residual risk: rules deploy, live smoke, and enabling `INGREDIENT_STORE_WRITES_ENABLED` remain open as #61 Part B (approval-gated); production index behavior unverified; state/preparation dimensions are free text until #62's shared vocabulary.

## #79 — beta validation in an isolated Firebase project

- [x] **Exercise save behavior away from production.**
  > Resolved: the full V5 live validation ran in `jlb-calorietracker-beta` (never production) across 2026-12-01 to 2026-12-03, following the runbook in [beta-validation.md](../docs/nutrition/beta-validation.md). Flows 1, 2, 3, 4, 5, 6, 7a, and 7b all passed live: research packet round trip with unknowns kept unknown, private profile create and revision, gap fill preserving unchanged fields, concurrent-edit conflict kept in the pending-save outbox, private override precedence with the curated record unchanged, and the Import Workspace meal save committed unlogged with the diary untouched. The chain took five PRs: #255 (meal store wiring and the `MEAL_STORE_WRITES_ENABLED` flag; merged `452a932`), #256 (UI wiring fixes for the three defects the first live run exposed; merged `f631e48`), #257 (rules alignment for the override `basedOn` bare-ref shape, deployed to beta only; merged `bdd2d2c`), #258 (import match path resolves the effective profile so an override is offered; merged `07c03f7`), and #259 (step 5 usability fixes; merged `5dca329`). Checks: the runbook Results table records each live run and re-run; CalorieTracker suite 1233 tests passed on the final PR; CI green at every merge. Residual risk: runbook gaps G3 to G6 stay open (meal rules are generic with no append-only validation, the fake port is not Firestore, cross-user denial was not live-checked with a second user, research responses are hand-built); #82 is proposed for G3. Seven beta ingredient documents (the synthetic grain identity, variant, and three revisions, plus the override variant and revision) remain in the beta project for console deletion, because ingredient deletes are denied by design. All shipped write flags (`INGREDIENT_STORE_WRITES_ENABLED`, `MEAL_STORE_WRITES_ENABLED`, `NUTRIENT_V2_WRITES_ENABLED`) remain false; production was never contacted.

## #82 — Harden meal-record rules (gap G3)

- [x] **Add append-only validation for meal records in `firestore.rules`, proven by emulator tests.**
  > Resolved: dedicated meal match blocks keep versions create-only with envelope validation tied to the head, advance the head by exactly one version with owner, meal id, and creation time immutable, deny deletes, and take both collections out of the generic write rule; pre-state existence checks close the orphan-pairing gap. Acceptance verified on main: meal record creates validate the stored shape, updates that rewrite history are denied, and `tests/rules/calorieTrackerMealStore.rules.test.ts` covers the allow and deny cases. Checks: canonical rules suite locally 229 passed at the round-2 head as recorded on the item; merged: 27222c3 (PR #261). Residual risk: rules deploy stays separately gated; no beta or production rules deploy is authorized by this item.
