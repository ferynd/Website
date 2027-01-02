# Continuous integration

Staged, release-blocking checks for `ferynd/Website` (AR-06 / T27). Workflow: `.github/workflows/ci.yml`. Contract: `.github/ci/contract.json`.

## Stages

| Stage | Blocking? | Owner | Local command |
|---|---|---|---|
| `lint` | yes | @ferynd | `npm run lint` |
| `unit-core` | yes | @ferynd | `npm test` |
| `unit-calorie-tracker` | yes | @ferynd | `cd public/tools/CalorieTracker && npm test` |
| `api-contract` | yes | @ferynd | `npm run test:api` |
| `docs-manifest` | yes | @ferynd | `npm run ci:contract && npm run ci:docs` (+ actionlint) |
| `rules-emulator` | yes | @ferynd | `npm run test:rules` (Java 21) |
| `build-cloudflare` | yes | @ferynd | `npm run cf:build` |
| `browser-public` | yes | @ferynd | `npm run build` then `next start -p 3100`, `npm run ci:smoke -- --profile local --base-url http://127.0.0.1:3100`, and `npx playwright test tests/browser/public` |
| `browser-auth` | yes | @ferynd | `NEXT_PUBLIC_FIREBASE_EMULATORS=1 npm run build` then `NEXT_PUBLIC_FIREBASE_EMULATORS=1 npm run test:browser-auth` (Java 21) |
| `concurrency` | yes | @ferynd | `NEXT_PUBLIC_FIREBASE_EMULATORS=1 npm run build` then `NEXT_PUBLIC_FIREBASE_EMULATORS=1 npm run test:concurrency` (Java 21) |
| `ci-gate` | yes (aggregate) | @ferynd | (CI only) fails unless every blocking stage succeeded |
| `deploy-smoke` | post-deploy only | @ferynd | `node scripts/ci/http-smoke.mjs --profile deployed --target production\|workers-dev` |

Pending stages, if any, are recorded in `contract.json` with owner, follow-up, and review-by date. They are **not** workflow jobs, so they cannot show a fake green check. `docs-manifest` fails if any T27 stage is neither a job nor a valid pending entry, or if a pending/post-deploy stage lists `tests` patterns (only blocking stages run tests).

`docs-manifest` also enforces workflow policy (SHA-pinned actions, artifact upload limited to redacted Playwright traces, `persist-credentials: false`, no `write` permission in any quoting, and no `secrets` context access in `ci.yml` in any form) and validates documentation links, including `#fragment` targets against GitHub-style heading slugs or explicit `id`/`name` anchors in Markdown files. Catalogue routes, lifecycle, sensitivity, back links, declared external script/style origins, the generated `docs/product-inventory.md`, and static HTML/JS sink checks now come from `app/lib/productManifest.ts` (AR-07). Retired Japan and CIFI routes must stay uncatalogued and absent.

`browser-public` keeps the AR-06 HTTP smoke (catalogue routes, no-JS catalogue links, Japan 404, removed CIFI estimator 404, security headers, unauthenticated transcriber probes, `/api/ready` with no secrets, and a 404 for the `.map` of every JS chunk referenced by any smoked page) and adds Playwright desktop and mobile projects. Catalogue `index.html` hrefs may 307 to the same-origin trailing-slash URL; the smoke follows that hop and then requires 200. Off-host redirects still fail. Playwright covers selected public routes (`/`, `/games`, `/tools`) with axe (no critical or serious violations), keyboard traversal, reduced-motion, and JavaScript-disabled reading. Remaining serious color-contrast findings on `/trips`, `/style-guide`, and some static pages stay with AR-17. `/tools` currently streams a loading shell that needs JavaScript to reveal the catalogue; the no-JS check asserts the catalogue HTML is still present. `browser-auth` and `concurrency` use the Firebase Auth/Firestore emulators and demo project `demo-website-browser-test` with synthetic personas. Those suites never use live Firebase or real accounts. Trip Planner browser coverage includes planner-timezone creation from two browser zones, series edits, DST rejection, overnight items, planner switching, and two-context event/participant writes. Transcriber API token verification still talks to Google JWKS, so emulator ID tokens are not accepted by those routes; the browser suite covers the Transcriber UI role gate and, with mocked `/api/transcriber/*` responses, cancel/unload/in-app-navigation/history-menu/Back-confirm/resumable-chunk/filtered-download/default-context recovery behavior.

## Required checks for James (branch protection)

Require these exact GitHub check names on `main`:

1. `ci-gate`
2. `lint`
3. `unit-core`
4. `unit-calorie-tracker`
5. `api-contract`
6. `docs-manifest`
7. `rules-emulator`
8. `build-cloudflare`
9. `browser-public`
10. `browser-auth`
11. `concurrency`

Remove the old PR #157 names if they were ever required: `Site (lint, build, test)` and `CalorieTracker (test)`.

Do **not** require `deploy-smoke` on pull requests.

## Registering a test

1. Put the file where its stage owns it (`app/**/*.test.ts(x)`, `scripts/**/*.test.ts`, `public/tools/CalorieTracker/**/*.test.js`, `tests/rules/**`, `tests/api/**`, or `tests/browser/{public,auth,concurrency}/**/*.spec.ts`).
2. Confirm `.github/ci/contract.json` already maps that path via exactly one **blocking** stage's `tests` regex (or extend the regex in the same PR). `.test.*` and registered `.spec.*` files are both subject to ownership and quarantine scanning.
3. CalorieTracker tests must also be listed in `public/tools/CalorieTracker/package.json`'s `test` script.
4. Root Vitest excludes CalorieTracker, `tests/rules`, and `tests/api` so each suite has one owner.
5. Root and CalorieTracker both run Vitest 4. `npm test` in each package collects V8 coverage for the targeted modules in `.github/ci/contract.json` and fails if a threshold is missed.
6. After changing stages, risks, or coverage targets, run `npm run ci:matrix` and commit the regenerated `docs/risk-to-suite-matrix.md`. `npm run ci:contract` fails if that file drifts, if a live product has no risk obligation, or if either package declares a different Vitest major.

## Vitest, coverage, and the risk matrix

Root `package.json` and `public/tools/CalorieTracker/package.json` both pin Vitest `4.1.6`. CalorieTracker stays a standalone package with its own lockfile and `npm test` script. That package now requires Node 20 or newer, matching Vitest 4. Coverage is targeted, not site-wide: token verification, sanitization, trace redaction, static safety, Trip Cost ledger/money math, the product manifest, and CalorieTracker pure calculation modules, including the shared `public/shared/nutrition/calculate.js` and `fit.js` files. Thresholds live in `contract.json` and are enforced by the blocking `unit-core` and `unit-calorie-tracker` jobs. The generated [risk-to-suite matrix](risk-to-suite-matrix.md) lists stages, tool obligations, and those thresholds.

## Flaky quarantine

File: `.github/ci/quarantine.json`.

Every skip-style call (`.skip`, `.todo`, `.fails`, `xit`, `xdescribe`) needs a `// ci-quarantine: <id>` comment on the line above that points to an unexpired entry:

```json
{
  "id": "Q-001",
  "stage": "unit-core",
  "test": "file > describe > case",
  "owner": "@ferynd",
  "issue": "https://github.com/ferynd/Website/issues/N",
  "added": "2026-11-05",
  "expires": "2026-12-05",
  "reason": "…"
}
```

Rules: owner, real issue URL, expiry ≤ 30 days after `added`. `.only`, Vitest `retry` (quoted, computed, or assigned spellings included), and `--retry` are always forbidden. Expired/orphaned entries fail `docs-manifest`. Quarantine never makes a stage non-blocking.

## Artifacts and privacy

CI uploads **no** artifacts except redacted Playwright traces on failure (`redacted-playwright-traces-public`, `redacted-playwright-traces-auth`, or `redacted-playwright-traces-concurrency` from `test-results`). Screenshots and videos stay off. Scripts print method/path/status/check name only — never bodies, tokens, or user content. Fixtures must be synthetic (`example.com`, `FAKE`/`EXAMPLE` key shapes). Trace redaction inspects trace entries by content, including extensionless and gzip-compressed Playwright `resources/<sha1>` bodies and JSON-encoded request/response strings inside `.network` entries. It strips passwords, ID/refresh/access tokens (including snake-case `id_token` refresh responses), Authorization and cookie headers, and API keys from JSON and form bodies, including HAR name/value records such as `headers`, `cookies`, `queryString`, and `postData.params`. If an entry cannot be inspected safely, or a secret remains after redaction, the script exits non-zero and CI skips the artifact upload.

## Sensitive allowlist

`.github/ci/sensitive-allowlist.json` entries need `file`, `pattern`, `owner`, `reason`, `reviewBy` (and optional exact `match`). Firebase web keys (`AIza…`) are public client identifiers (AGENTS.md). The allowlist permits **only the exact** Firebase `apiKey` string (any path, including bundles). Any other `AIza…` value (for example a leaked `GEMINI_API_KEY`) fails CI. The allowlist is also seeded for the already-public admin email in rules fixtures and the synthetic OpenAI-shaped redaction fixture. New hits outside the allowlist fail CI; do not silently broaden patterns — ask before allowlisting real content.

Patterns include private keys, OpenAI/GitHub/Slack/Google key shapes, bearer JWTs (`jwt-token`, which covers `TMDB_READ_ACCESS_TOKEN`), and 32-hex TMDB v3 keys (`tmdb-api-key`, flagged only within TMDB/`api_key` context). There are no filename-based exemptions: `PLAN.md`, `VERIFY.md`, and other notes are scanned like any file. Synthetic fixtures use a `FAKE`/`EXAMPLE` marker inside the matched value, or (for shapes that cannot carry one, such as hex keys) an exact `file` + `pattern` + `match` allowlist entry.

## Deploy smoke

Workflow: `.github/workflows/deploy-smoke.yml` (manual `workflow_dispatch` with `target=production|workers-dev`, plus a daily schedule). Read-only requests to allowlisted public hosts; no secrets; never calls paid AI/TMDB routes. Route probes follow same-origin canonical redirects (for example `/tools/CalorieTracker/index.html` → `/tools/CalorieTracker/`) and then require HTTP 200. Absence checks (`JapanTrip.html`, `/tools/cifi-research-estimator`, source maps, private `node_modules`) stay redirect-manual so a bounce cannot hide a live file.

```bash
gh workflow run deploy-smoke.yml -f target=production
```

Deployed smoke reads the live commit from `GET /api/ready` (or `X-Release-SHA`) and compares it with `SMOKE_EXPECTED_SHA` / `GITHUB_SHA` when both values are known. If the live or expected SHA cannot be known, smoke prints `SKIP` and does not fail. See [docs/environments.md](environments.md).

Smoke also probes `/api/ready` and fails if the payload includes secrets or extra fields. Public catalogue route probes feed `ROUTE_FAILURE_RATE`; any failed route fails the workflow. A failed `deploy-smoke` run is the repository alert for smoke failure (GitHub Actions check plus the `smoke-failure` annotation). The `route-failure-rate` annotation is emitted only when smoke printed `ALERT route-failure-rate`, so a SHA mismatch or setup failure does not claim a route-rate breach. No third-party telemetry vendor or outbound alert destination is configured.

## Follow-ups

- **AR-17** — remaining static CSS, token, and form-control design-system work (F-014, F-015, F-016).
