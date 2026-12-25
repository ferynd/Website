# Environment registry

Non-secret deployment record for locating the running application from this repository (F-152 / AR-01). Do not put API keys, tokens, or account secrets here.

## Production

| Item | Value |
| --- | --- |
| Hostname | <https://jamesberto.com> |
| WWW hostname | <https://www.jamesberto.com> |
| Worker name | `jamesberto-website` |
| Platform | Cloudflare Workers via `@opennextjs/cloudflare` |
| Production branch | `main` |
| Build command | `npm run cf:build` |
| Deploy command | `npx opennextjs-cloudflare deploy` |
| Custom domains | `jamesberto.com` and `www.jamesberto.com` in `wrangler.jsonc` |

Workers Builds deploys `main` to production. A merge to `main` is the production release path. Do not run a manual Cloudflare deploy from an agent session.

## Staging and preview

| Item | Value |
| --- | --- |
| workers.dev URL | <https://jamesberto-website.arkkahdarkkahd.workers.dev> |
| Preview versions | Other branches upload Worker versions (`npx opennextjs-cloudflare upload`) rather than replacing production |
| Local production-equivalent | `npm run cf:preview` (`wrangler dev` after `cf:build`) |
| Local Next.js | `npm run build` then `npx next start` |

The workers.dev host is the discoverable non-custom-domain URL for the same Worker. Version/preview URLs are created by Workers Builds and are not a second production hostname.

## Branch and environment mapping

| Git ref | Environment | What ships |
| --- | --- | --- |
| `main` | production | Worker `jamesberto-website` on jamesberto.com and www |
| any other branch | preview | Uploaded Worker version; production custom domains stay on the last `main` deploy |
| pull request | CI only | GitHub Actions builds and tests; no production write |

## How to read the deployed commit SHA

The running Worker exposes a public release identifier. It is a git commit SHA, never a secret.

1. `GET https://jamesberto.com/api/ready` returns JSON with only `ready` and `release`.
2. The same response includes header `X-Release-SHA`.
3. Next-handled routes also send `X-Release-SHA` when the SHA was known at build time.
4. App Router error boundaries print `Release <sha>` so a user-visible failure can be tied to a commit.

Build-time SHA sources, in order:

1. `WORKERS_CI_COMMIT_SHA` from Cloudflare Workers Builds
2. `CF_PAGES_COMMIT_SHA` (legacy Pages builds)
3. `GITHUB_SHA` in GitHub Actions
4. `RELEASE_SHA` / `NEXT_PUBLIC_RELEASE_SHA` if already injected
5. `git rev-parse HEAD` in a local checkout
6. `unknown` when none of those exist

`next.config.ts` injects the resolved value as `RELEASE_SHA` and `NEXT_PUBLIC_RELEASE_SHA` during `next build` / `cf:build`.

## Deploy smoke SHA comparison

`scripts/ci/http-smoke.mjs --profile deployed` reads the live SHA from `/api/ready` (or `X-Release-SHA`) and compares it with `SMOKE_EXPECTED_SHA`, then `GITHUB_SHA`, then the local checkout.

- When both values are known and differ, smoke fails.
- When the live SHA cannot be known — for example the currently deployed Worker predates `/api/ready`, or a local process has no git metadata — smoke prints `SKIP` and does not fail.
- Same-release Firestore/Storage rules verification is still AR-02 and is not part of this SHA check.

See also [Deployment in README.md](../README.md#deployment) and [docs/ci.md](ci.md#deploy-smoke).
