# Audit Remediation — Completed Archive

Read only for reconciliation, regression investigation, or historical review. Active priority and implementation instructions live in `backlogs/audit-remediation.md`.

## Archive format

Move an initiative here only after its implementation is merged to `main`, acceptance criteria and required deployment are verified, and regression coverage exists:

`- [x] **AR-NN Title** — Resolved: <outcome>; findings: <ids>; checks: <summary>; merged: <sha>; residual risk: <none or concise note>.`

Detailed rationale remains in the implementation PR and linked audit reports.

## Completed initiatives

- [x] **AR-06 Add staged, release-blocking CI** — Resolved: staged CI with blocking lint, unit-core, unit-calorie-tracker, api-contract, docs-manifest, rules-emulator, build-cloudflare, and browser-public jobs behind the ci-gate; deploy-smoke runs on dispatch/daily; browser-auth and concurrency moved to AR-18, Vitest consolidation to AR-19, observability to AR-20; findings: F-006, F-007, F-044–F-049, F-151; checks: lint, unit 1887, CalorieTracker 584, api 42, rules 104, contract/docs, actionlint, build and smoke, as recorded on the PR, and every later PR's green ci-gate (10 checks) is standing evidence the gate blocks merges; merged: `cfe0404` (PR #182, implementation commit `a1567c6`); residual risk: the deploy-smoke SHA check was pending F-152 at merge time.
- [x] **AR-07 Create a typed product manifest and static safety checks** — Resolved: catalogues derive from `app/lib/productManifest.ts`; CI fails on missing, private, retired, or uncatalogued public routes and runs docs inventory plus sensitive/static-sink checks; findings: F-010, F-011, F-012, F-013, F-017, F-135, F-149, F-151; checks: lint, unit, CalorieTracker, ci:docs, ci:contract, build, local smoke including Japan and CIFI 404, as recorded on PR #273; merged: `0fc9ec2` (PR #273); residual risk: F-014, F-015, and F-016 remain AR-17; sink scanning is a guardrail, not a substitute for review.
- [x] **AR-15 Correct CIFI projection anchoring and declining-curve solving** — Resolved: unused CIFI Research Estimator removed and the projection work retired as obsolete; findings: F-050, F-052; checks: lint, unit 2215, CalorieTracker 1233, api 43, rules 229, contract/docs, build, cf:build, local smoke including CIFI 404, as recorded on PR #267; merged: `aa6bd2a` (PR #267); residual risk: leftover browser localStorage keys on devices that previously used the tool.
- [x] **AR-18 Browser, authenticated, and concurrency test harness** — Resolved: Playwright desktop/mobile, axe on selected public routes, keyboard/reduced-motion/no-JS, Auth-emulator multi-role workflows, two-context concurrency, redacted traces only, and blocking `browser-auth`/`concurrency` jobs; findings: F-044, F-045, browser part of F-046; checks: lint, unit 2247, CalorieTracker 1269, rules 230, contract/docs, build, Playwright public/auth/concurrency, as recorded on PR #274, with all 12 CI checks green and a clean Codex review on `bff30d6`; merged: `772f438` (PR #274); residual risk: axe is limited to `/`, `/games`, and `/tools`; remaining contrast stays AR-17; Transcriber suite covers the UI role gate only because emulator ID tokens are not accepted by Google JWKS verification; Trip Cost source rules allow the member list query, and production rules are not deployed.
- [x] **AR-19 Consolidate Vitest major and add a targeted coverage contract** — Resolved: root and CalorieTracker both run Vitest 4.1.6; CalorieTracker stays a standalone package; targeted coverage thresholds for security-critical/pure modules; risk-to-suite matrix generated from `contract.json`; findings: F-007, rest of F-049; checks: lint, ci:docs, ci:contract, unit 2259 with coverage, CalorieTracker 1269 with coverage, api 43, rules 230, build, as recorded on PR #275, with all 12 CI checks green and a clean Codex review on `2179133`; merged: `e8670b0` (PR #275); residual risk: coverage is targeted, not site-wide; unlisted modules can still regress without failing the threshold check.

## Findings closed by work merged after the audit baseline

These are not AR initiative completions; they are upstream feature PRs that fully superseded specific source findings and were reconciled before this backlog was published.

- [x] **PR #152 Transcriber quality pipeline** — deterministic cross-chunk overlap/reconciliation, conservative speaker identity, separate range classification, and SHA-256 clip cache identity closed F-057, F-058, F-062, and F-063; checks reported: root tests, TypeScript, lint, Next build, Cloudflare build, diff check; merged `a4bd351`.
- [x] **PR #153 Recipe workflow schema v2** — exact prompt/schema contract and structural workflow chronology/cycle validation closed F-094 and F-095; checks and focused workflow/schema coverage reported in the PR; merged `8912876`.
