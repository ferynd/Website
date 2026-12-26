# Privacy-safe observability

AR-20 / F-047 / F-048. Production diagnostics stay on this repository and the existing Cloudflare Worker logs. There is no third-party telemetry vendor and no external alert destination that sends messages.

## Event taxonomy

Allowed fields only:

| Field | Meaning |
| --- | --- |
| `operation` | Coarse operation name (`readiness`, `app-router`) |
| `stage` | Stage within that operation (`probe`, `error-boundary`) |
| `status` | `ok`, `error`, `denied`, or `timeout` |
| `durationBucket` | `<50ms`, `50-199ms`, `200-999ms`, `1-4s`, `>=5s` |
| `releaseSha` | Public commit SHA or `unknown` |
| `errorCategory` | `auth`, `validation`, `timeout`, `provider`, `unavailable`, `internal`, `unknown` |

`app/lib/observability/eventTaxonomy.ts` rejects extra keys and forbidden fields, including transcript text, notes, conflict content, recipe data, auth tokens, booking details, and raw provider bodies. `logSafeEvent` drops invalid payloads instead of writing them.

## Readiness

`GET /api/ready` returns `{ "ready": true, "release": "<sha or unknown>" }` and header `X-Release-SHA`. It does not report environment values, provider keys, or Firebase config.

## Error boundaries

`app/error.tsx` and `app/global-error.tsx` show a recovery action and the release id. They do not render stack traces, error messages, or user content.

## Alerts

Repository-defined alerts use GitHub Actions failure signaling:

- **Smoke failure:** `.github/workflows/deploy-smoke.yml` fails when public smoke checks fail. The workflow then emits a `smoke-failure` error annotation.
- **Route failure rate:** the same smoke run counts public catalogue route probes. Any failed route makes `ROUTE_FAILURE_RATE` non-zero, prints `ALERT route-failure-rate`, and fails the workflow. The workflow emits the `route-failure-rate` annotation only when that alert line is present, so a SHA mismatch or setup failure does not claim a route-rate breach. The threshold is zero failed public routes.

GitHub surfaces those failed workflow runs through the repository's existing Actions checks and notification settings. This change does not add Slack, email, PagerDuty, or other outbound alert hooks.

Deploy smoke skips the SHA comparison when the live or expected commit cannot be known. That skip is documented in [docs/environments.md](environments.md#deploy-smoke-sha-comparison).
