# V5 / #79: beta validation runbook and record

Rollout decision V5 (James, 2026-11-10): validate the full ingredient creation and update flow in the isolated test environment. This file is the #79 runbook and the V5 record. It covers the verified state of the beta project, the setup it still needs, the live validation script, and the results so far.

The isolated project is `jlb-calorietracker-beta` (display name CalorieTracker Beta). James confirmed it under his #79 confirmation rule on 2026-11-10. Production (`jlb-calorietracker`) is never part of this runbook. The V5 prerequisite save path is merged (PR #218, `267942f`).

**Status: the live run RAN on 2026-12-02 at main `452a932`, with failures. Flow 1 passed; flows 2, 6, and 7b failed on three UI wiring defects (import candidate confirmation threw `run is not defined`; a brand-new profile save was refused with `base_revision_required`; a curated override save was refused with `basis_required`), and flows 3 to 5 were blocked because no private profile could be created. The three fixes and UI-level regression tests landed in the V5 UI wiring PR; a re-run of flows 2 to 7b follows its merge. The four console setup steps were completed on 2026-12-01, step L1 (beta rules) was deployed to beta only on 2026-12-01, and the test user UID was captured at the session (see Results). Gaps G1 and G2 are resolved: the Import Workspace save button uses a Firestore meal store, and meal saving has its own flag (`MEAL_STORE_WRITES_ENABLED`, shipped false) together with `INGREDIENT_STORE_WRITES_ENABLED`. `NUTRIENT_V2_WRITES_ENABLED` stays false, so a meal save does not write a v2 food or diary entry.** The chained flow test is the local evidence for the domain layer; the live run is the evidence for the UI layer ([betaFlowValidation.test.js](../../public/tools/CalorieTracker/nutrition/betaFlowValidation.test.js)). See [Results](#results).

## Rules for every beta session

- The shipped write flags stay false. `INGREDIENT_STORE_WRITES_ENABLED`, `MEAL_STORE_WRITES_ENABLED`, and `NUTRIENT_V2_WRITES_ENABLED` in [capabilities.js](../../public/shared/nutrition/capabilities.js) are never changed by this work. Beta enablement happens only inside a local, uncommitted beta build during the live run (step L2), never by flipping the shipped capabilities.
- Production is never contacted. Every Firebase CLI command names `--project jlb-calorietracker-beta` explicitly. Do not run `firebase use`. Do not run any command with `--project jlb-calorietracker`.
- No deploys of Hosting, Functions, Storage, indexes, or Auth. The only rules deploy is the beta-only step L1, and only inside a supervised live run.
- Synthetic data only. Test ingredient names, values, and meals are invented. None of James's food names, values, or diary entries go into the beta project, this file, or the repository.
- The beta web app config stays outside the checkout. Firebase web keys are public identifiers, but committing the beta config would point shipped code at beta.

## Access prerequisite: restore the Firebase CLI credential

The CLI login for this environment is kept as a backup file, not in the default home. Restore it into a throwaway home for each session:

1. Create `/tmp/fbhome/.config/configstore/` (the firebase-tools configstore location under that home).
2. Copy `~/.firebase-cli/configstore-backup.json` to `/tmp/fbhome/.config/configstore/firebase-tools.json` with mode `0600`.
3. Run every CLI command with `HOME=/tmp/fbhome`, for example `HOME=/tmp/fbhome npx firebase projects:list`.
4. Never print, paste, or commit the file or its tokens. Remove `/tmp/fbhome` at the end of the session.

## Verified beta state

Verified by the orchestrator on 2026-11-11 at about 01:50 CT, with the credential restored as above. Every command was read-only.

| Check | Command | Evidence |
| --- | --- | --- |
| Both projects are visible | `firebase projects:list` | Lists `jlb-calorietracker` (production, project number 994744135946) and CalorieTracker Beta `jlb-calorietracker-beta` (project number 94545123847). |
| Firestore database | `firebase firestore:databases:list --project jlb-calorietracker-beta` | Fails with HTTP 403: "Cloud Firestore API has not been used in project jlb-calorietracker-beta before or it is disabled." Database existence cannot be confirmed through this blocked API call. Check again after enabling the API. |
| Registered apps | `firebase apps:list --project jlb-calorietracker-beta` | "No apps found." |

Conclusion: a live beta run cannot be completed until the beta setup is verified: enable the Cloud Firestore API, confirm or create the (default) Firestore database, register a web app, and create a test auth user. A 403 for a disabled API is not proof that no database exists. CLI POST-type operations are blocked in this sandbox by the egress proxy (HTTP 411, the same failure that blocked `firebase projects:addfirebase`), so these are Firebase Console steps for James or a supervised browser session. No CLI project mutation was attempted, the production project was not touched, and no rules were deployed anywhere.

## Beta setup (console, beta only, in order)

**All four steps were completed on 2026-12-01; see Results. This section is kept as the record of how the beta project was set up and how to redo it.**

Do each step with **CalorieTracker Beta (`jlb-calorietracker-beta`)** selected in the console project picker. Check the project id on the page before each click. Do not use the CLI for these steps: POST requests from this sandbox fail with HTTP 411 at the egress proxy.

1. **Enable the Cloud Firestore API.** Google Cloud Console → APIs & Services → Library → search "Cloud Firestore API" → Enable (direct path: `console.cloud.google.com/apis/library/firestore.googleapis.com?project=jlb-calorietracker-beta`). Creating the database in step 2 may also enable it; record which happened.
2. **Confirm or create the (default) Firestore database.** After the API is enabled, list the beta databases. If `(default)` does not exist, Firebase Console → CalorieTracker Beta → Build → Firestore Database → Create database. Keep the database id `(default)`. Choose a location (it cannot be changed later) and start in **production mode**, so everything is denied until the beta rules from step L1 are in place. Do not choose test mode.
3. **Register a web app.** Firebase Console → Project settings (gear) → General → Your apps → Add app → Web. Use a nickname such as `calorietracker-beta-web` and do not set up Hosting. Save the config object to a private file outside the checkout. It is used only in step L2.
4. **Create a test auth user and check local sign-in authorization.** Firebase Console → Build → Authentication → Get started → Sign-in method → enable Email/Password. Then Users → Add user with a synthetic address (not James's account) and a generated password kept privately. The password is held in Pumpkin's private store outside the checkout. **Keep this test account for future beta runs (James, 2026-12-01); do not delete it during cleanup.** Its UID was not captured at creation; capture it during the V5 live session and record it in Results. Under Authentication → Settings → Authorized domains, check whether `localhost` is listed. Firebase projects created after April 28, 2025 do **not** include it by default. If using the local beta UI requires it, add `localhost` to **the beta project's** authorized domains only and remove it after the test. A second synthetic user is optional; it makes the cross-user part of flow 6 checkable live. Reference: [Firebase Authentication FAQ](https://firebase.google.com/docs/auth/faq-and-troubleshooting).

Afterwards, re-run the read-only checks: `firestore:databases:list --project jlb-calorietracker-beta` should list `(default)`, and `apps:list --project jlb-calorietracker-beta` should list the web app. Record both in [Results](#results).

## Live validation script

Run only after the four setup steps are recorded, in one supervised session. Start a log with the date, the operator, the repository `main` SHA, the beta project id, the ruleset name (step L1), and the flag values used in the local build (step L2).

### Preparation

- **L1. Beta rules (beta only).** Deploy the repository `firestore.rules` at the recorded `main` SHA to beta only: `HOME=/tmp/fbhome npx firebase deploy --only firestore:rules --project jlb-calorietracker-beta`. This is a POST and may hit the same HTTP 411 block. If it does, paste `firestore.rules` into Firebase Console → Firestore Database → Rules for CalorieTracker Beta and publish it there. Record the ruleset name and the source SHA. Never deploy to `jlb-calorietracker`.
- **L2. Local beta build (never committed).** Make a throwaway worktree of the recorded `main` SHA outside the repository. In that copy only: replace `public/tools/CalorieTracker/firebaseConfig.js` with the beta web app config from setup step 3, and set `INGREDIENT_STORE_WRITES_ENABLED = true` and `MEAL_STORE_WRITES_ENABLED = true`. Leave `NUTRIENT_V2_WRITES_ENABLED = false` (release phase 5: legacy food and diary writes stay v1 in the beta). Serve that copy on `localhost` only after verifying the beta project's Authentication authorized domains as described in setup step 4; sign in as the synthetic test user. Before starting, confirm the page's Firebase project id is `jlb-calorietracker-beta` (Settings line or the network panel) and that the Ingredient Import panel shows save on. Never commit, push, or deploy the throwaway copy.
- **L3. Baseline.** Before any flow, note in the log that the test user has no diary entries and no saved foods, and record the Settings line for the ingredient store.

### Flows

Evidence for each flow: a screenshot or text of the visible UI result, plus the Firestore Console document path(s) and the fields named below. Record values from the synthetic fixture only.

| # | Flow | Steps | Expected outcome | Evidence to record |
| --- | --- | --- | --- | --- |
| 1 | Research a missing ingredient | Ingredient Import (Beta): import a one-line synthetic list for an ingredient not in the catalog or library. Match (line is `missing`), Skip official lookup (not enabled), copy the research packet, paste back a synthetic response that sets a few macros as measured with one versioned source and leaves at least one micronutrient unknown with a reason. | The line resolves from the packet. Unknown fields stay unknown, not zero. Nothing is written to Firestore. The diary is unchanged. | Packet request id; applied fields and the unknown field with its reason; Firestore shows no new documents. |
| 2 | Add a new private profile | Save the researched result to the library ("Save to my library"). | Revision 1 is created under the test user. | Paths `artifacts/default-app-id/users/<uid>/ingredientIdentities/<id>`, `ingredientVariants/<variantId>` (`headRevision: 1`), `ingredientRevisions/<variantId>~r1`; per-field provenance and source with version and dates; the unknown field is `null` with `status: unknown`. |
| 3 | Fill a missing micronutrient | Library: open the profile, research only the missing micronutrient (pinned packet), paste back a synthetic measured value, save. | Revision 2 is created; it supersedes revision 1. | `ingredientRevisions/<variantId>~r2` with `supersedes` pointing at r1; the head shows `headRevision: 2`; the filled field has its own source. |
| 4 | Update preserving unchanged fields | Compare r1 and r2 in the Firestore Console. | Every field other than the filled one has the same value, quality, and provenance in r2 as in r1. r1 is unchanged. | Field-by-field comparison of the two documents (copy the JSON of both). |
| 5 | Concurrent revisions | Open the same profile in two tabs at the same revision. Save a synthetic label edit in tab A, then a different edit in tab B. | Tab A saves the next revision. Tab B shows a revision conflict, keeps its draft, and writes nothing. | The visible conflict message; head revision after both saves; no extra revision document; the retained pending save in the browser (IndexedDB) for tab B. |
| 6 | Private override precedence | Library: pick a curated profile, save a private override with one synthetic label value. If a second test user exists, sign in as that user and view the same curated profile. | The test user sees the private override instead of the curated record. The curated record is unchanged. The second user sees the curated record. | Override path `ingredientVariants/ov-…` with `overrides` set and `basedOn` the curated ref; the Library view for both users. |
| 7a | Library save path | Covered by flows 2, 3, 5, and 6 (each save goes through `commitLibraryEdit`). | Each save is committed or visibly refused; none writes a diary day. | The saved refs; the test user still has no `dailyEntries` documents. |
| 7b | Import Workspace save path | Import a two-line synthetic meal that uses the revision-2 profile and the override, review it, and press save. | Committed save with `logged: false` and never a diary write. The save button uses the Firestore meal store from [services/mealStore.js](../../public/tools/CalorieTracker/services/mealStore.js). | Record the visible "Saved meal. This meal was not logged to the diary." line, the `mealRecords` and `mealRecordVersions` document paths, and that no `dailyEntries` document was written. |

After the flows: confirm that `dailyEntries` and `foodItems` for the test user are still empty (abandoning the beta leaves the diary unchanged until an explicit diary add), and that no legacy food or diary document has a v2 shape.

### Cleanup

- Delete every test document under `artifacts/default-app-id/users/<test uid>/` in the beta Firestore Console (the rules deny client deletes of ingredient documents; the console is not bound by the rules). Alternatively, delete the beta database itself if no further beta run is planned.
- Keep the test user account for future beta runs (James, 2026-12-01). Delete only its test documents (above); do not delete the account in Authentication → Users.
- Delete the throwaway worktree from step L2. Keep the private beta config file and the test account record with the beta setup records for future runs.
- Remove `/tmp/fbhome`.
- In the repository checkout, confirm `git status` is clean and `INGREDIENT_STORE_WRITES_ENABLED`, `MEAL_STORE_WRITES_ENABLED`, and `NUTRIENT_V2_WRITES_ENABLED` in `capabilities.js` are still `false`.
- Record the cleanup in the log.

## Local evidence: chained flow validation

[betaFlowValidation.test.js](../../public/tools/CalorieTracker/nutrition/betaFlowValidation.test.js) chains the seven flows in one narrative against one in-memory fake port (`fakePort` from [ingredientFixtures.js](../../public/tools/CalorieTracker/nutrition/ingredientFixtures.js)). It is in the CalorieTracker `npm test` list and the `unit-calorie-tracker` CI stage. Ingredient, meal, and nutrient v2 write flags are mocked on inside that file only; its last test reads the real `capabilities.js` and asserts all three are false.

| Step | Test | What it proves |
| --- | --- | --- |
| 1 | `flow 1` | A missing line goes import → match (`missing`) → lookup (`not_performed`; a packet is refused before it) → packet (0 model calls) → synthetic response applied. Unknown iron stays `null` with its reason. Nothing is written. |
| 2 | `flow 2 + 7a` | `commitLibraryEdit` with `create` saves the research result as private revision 1: per-field provenance keyed to the request's source, the source version and `permittedUse: review_required`, iron `unknown` with `gap:` reason. |
| 3, 4 | `flows 3 + 4` | Pinned research for `iron` only, saved as revision 2. `supersedes` points at revision 1. For every other field, value, quality, and per-field provenance are byte-identical to revision 1, and every revision-1 source is kept byte-identical. The stored revision-1 document is byte-identical. |
| 5 | `flow 5` | An edit staged from revision 1 before the fill was saved now returns `revision_conflict`, `retained: true`. The draft is in the pending-save outbox with `baseRevision: 1`. The store is byte-identical before and after; the head stays at 2. |
| 6, 7a | `flows 6 + 7a` | A private override saved through `commitLibraryEdit` is what `resolveEffectiveProfile` returns for the owner; copied curated fields keep the curated provenance; the curated record is unchanged. A store for another user on the same port still resolves the curated record. |
| 7b | `flow 7b` | The Import workspace matches revision 2 and the override through `store.resolveRef`, calculates (totals checked against the profile values), and `saveWorkspace(workspace, { store: mealStore })` returns `committed: true`, `logged: false`. The saved meal record pins both refs. Exactly one meal head and one meal version are written; no ingredient document changes; every document in the port is in an ingredient or meal collection under the owner (no `dailyEntries`, no `foodItems`). |
| flags | last test | The real `capabilities.js` keeps `INGREDIENT_STORE_WRITES_ENABLED`, `MEAL_STORE_WRITES_ENABLED`, and `NUTRIENT_V2_WRITES_ENABLED` false. With the local mock off, `commitLibraryEdit` returns `writes_disabled`. |

The tests are guards: they pass on `main` with no production change. To check that they can fail, two production edits were applied temporarily and then restored with `git checkout` (git confirmed clean): removing the stale-base check in `ingredientStore.saveRevision` failed flow 5 and the chain after it; skipping the override lookup in `resolveEffectiveProfile` failed flow 6 and the chain after it (3 of 7 tests failed).

## Gaps

G1 and G2 are resolved. The remaining gaps are documented instead of worked around.

- **G1. Resolved.** [ui/importWorkspace.js](../../public/tools/CalorieTracker/ui/importWorkspace.js) passes `workspaceSavePorts(getMealStore)` into `saveWorkspace`. [services/mealStore.js](../../public/tools/CalorieTracker/services/mealStore.js) builds a Firestore port and calls `createMealStore`, the same shape as [services/ingredientStore.js](../../public/tools/CalorieTracker/services/ingredientStore.js). With the shipped meal flag false, the button still returns the export copy and does not open the store. The throwaway L2 build turns the flag on.
- **G2. Resolved (James, 2026-12-01).** Meal saving has its own switch, `MEAL_STORE_WRITES_ENABLED`, default false. `workspaceCapabilities().save` is `INGREDIENT_STORE_WRITES_ENABLED && MEAL_STORE_WRITES_ENABLED`. It does not read `NUTRIENT_V2_WRITES_ENABLED`. A committed save sets `logged: false` and writes `mealRecords` and `mealRecordVersions` only.
- **G3. Meal record rules are generic.** `mealRecords` and `mealRecordVersions` fall under the generic owner read/write rule in `firestore.rules`. There is no append-only or immutability validation, unlike the four ingredient collections. Meal-version immutability currently rests on the client store, not on rules. Owner write and cross-user denial for those two collections are covered by the emulator rules suite. That owner grant is enough for the live flow 7b save; it is not an immutability guarantee.
- **G4. The fake port is not Firestore.** The chained test uses the optimistic in-memory port and fake caches. Real transaction behavior, the IndexedDB profile cache and outbox, the curated catalog shards, and index behavior are only exercised by the live run (and, for rules, by the emulator suite).
- **G5. Cross-user denial is not live-checked by the local test.** Flow 6's "owner only" part is shown with a second store on the same port. Rules-level cross-user denial is covered by the emulator rules tests, not by this suite and not yet live.
- **G6. Research responses are hand-built.** The local test pastes synthetic `nutrition.researchResponse` objects. No assistant round trip is exercised.

## Results

| Date | Run | Result |
| --- | --- | --- |
| 2026-11-11 | Beta state check (orchestrator, read-only CLI) | See [Verified beta state](#verified-beta-state): Firestore API not enabled, no database, no apps. |
| 2026-11-11 | Live run | **NOT YET RUN.** Blocked on the four console setup steps. Flow 7b was also blocked live by gaps G1 and G2. |
| 2026-12-01 | Beta console setup (supervised browser session) | All four setup steps completed in `jlb-calorietracker-beta`: the Cloud Firestore API is enabled and the `(default)` database created (Firestore Native, Standard edition, location nam5, production mode rules); web app `calorietracker-beta-web` registered (app id `1:94545123847:web:1107151059cb93b900a8a2`; config held in a private file outside the checkout); Email/Password provider enabled (Email link not enabled); test user `beta-tester@example.com` created, password held privately, account kept for future beta runs per James's 2026-12-01 decision; authorized domains already listed `localhost` by default, nothing added. Test user UID not yet captured; capture it during the live session and record it here. Production untouched; no billing change; no rules deployed. |
| 2026-11-11 | Chained flow validation (local) | `betaFlowValidation.test.js` 7 passed (7). CalorieTracker `npm test`: 50 files, 1209 tests passed. Both shipped write flags false. |
| 2026-12-01 | G1 and G2 code resolution | Flow 7b is no longer blocked on a missing meal store or on `NUTRIENT_V2_WRITES_ENABLED`. The live run is still **NOT YET RUN** (L1, L2, and the test user UID remain). Shipped `INGREDIENT_STORE_WRITES_ENABLED`, `MEAL_STORE_WRITES_ENABLED`, and `NUTRIENT_V2_WRITES_ENABLED` stay false. No rules were deployed. |
| 2026-12-01 | L1 beta rules deploy (Grok Bot) | `firestore.rules` at main `452a932` deployed to beta only at 5:33 PM CT. Ruleset `projects/jlb-calorietracker-beta/rulesets/89707011-5d96-4761-b4a4-ab4c86ad999b`; file sha256 `ec04299106af3302081f069201521b72ef44e6abf469b0f1799acd221b2b6ecc`, live read-back matched. Production ruleset unchanged. One compile warning (unused function `ingredientNutrientKeys`). |
| 2026-12-02 | Live run (supervised; local headless browser against a throwaway L2 build) | Test user UID captured: `dDRAvwftseRbnYH5HZHHEFGzBBh1`. Baseline and flow 1 passed (packet refused before the lookup step with `official_lookup_required`; iron stayed unknown, never zero). Flow 2 **failed**: `Not saved (base_revision_required)`; the Library save handler supplies no create payload for a brand-new profile. Flow 6 **failed**: `Not saved (basis_required)`; the handler nulls the base when it builds the override create payload, and the research response validator also rejects setting a field the packet did not request (`unknown field`), so an existing value cannot be overridden through the UI. Flows 3, 4, and 5 **not runnable**: no private profile can be created. Flow 7a **partial**: every save visibly refused, diary untouched, no commit possible. Flow 7b **failed**: clicking a match candidate button throws `ReferenceError: run is not defined` in `ui/importWorkspace.js`, so the lines stayed unpinned and the save refused with `unpinned_lines`. No documents were written in any collection; cleanup verified the test user subtree empty. Full evidence posted on issue #252. |
| 2026-12-02 | UI wiring fixes and regression tests (V5 UI wiring PR) | All three defects fixed in the UI layer: candidate confirmation receives the workspace runner as a callback; the Library save builds an explicit create payload (identity, dims, per-100g basis in the researched state) for a brand-new profile; the override create payload carries the curated basis and the commit keeps the curated revision as the base. New `ui/workspaceWiring.test.js` drives the real DOM handlers for all three cases; each test failed before the fix with the live-run error and passes after. Re-run of flows 2 to 7b follows the merge. |
