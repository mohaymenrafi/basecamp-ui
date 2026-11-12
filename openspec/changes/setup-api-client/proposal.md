# Proposal

## Why

Every screen talks to the Project Camp API through cookies, a refresh-token flow and a fixed response envelope. If each feature handled this itself, refresh races, mixed error handling and hand-written types would drift from the backend. One API client, one query client and a generated contract (D-12) give every later change a single, tested data path.

## What Changes

- Add the contract pipeline: `openapi/openapi.json` (pinned spec), `openapi-ts.config.ts`, and the scripts `api:pull` and `api:generate`. The output goes to `src/api/generated` and is committed.
- Add `src/types/api.ts`, which re-exports the generated domain types under the PRD 7.4 names (`Project`, `ProjectListItem`, `Task`, `TaskListItem`, `TaskDetail`, `Member`, `Note`, `Pagination`, ...) and defines `Page<T> = { items: T[]; pagination: Pagination }` (D-18).
- Add `src/lib/api-client.ts`: it configures the generated fetch client with `credentials: "include"`, a custom `fetch` that runs the single-flight refresh flow, and request interceptors for `X-Request-Id` and an optional `X-Socket-Id` provider. Both headers sit behind one flag that stays off until BE-15 (PRD 13.1).
- Add `src/lib/api-error.ts`: `ApiError`, normalization of all error shapes, and `applyServerErrors(form, error)`.
- Add `src/lib/auth-events.ts`: a small signal for "session ended" and "email not verified", which the API client emits and the auth features subscribe to.
- Add `src/lib/query-client.ts` with the PRD 14.1 defaults, plus a global mutation error handler for 0, 403, 429 and 5xx (PRD 17.1, 12.1 rule 4).
- Add `<Providers>`: QueryClient, nuqs adapter and the sonner `<Toaster>` styled per `docs/design-system.md` section 11, plus `src/lib/notify.ts`, which gives each toast kind its PRD 17.4 duration.
- Add `unwrap` and `toPage` helpers: `toPage(data, "tasks")` turns `{ tasks, pagination }` into `Page<T>`.
- Add MSW test infrastructure (`src/test/msw`) and unit tests for the client.

PRD IDs covered: FR-AUTH-01, FR-AUTH-03, FR-AUTH-04, RT-08 (header plumbing), NFR-12, NFR-19, section 7.1 rules 1–4, 13.1–13.5, 14.1, 17.1 (mutation toasts), 17.4, section 19 unit tests (API client, envelope unwrap).

Backend dependencies: BE-23 (OpenAPI spec at `/api/v1/openapi.json`, done; the docs UI is still open), BE-20 (error `code`, done), BE-15 (CORS allows `X-Request-Id` and `X-Socket-Id`, **open**; soft, the headers stay off until it ships).

Changes that must be applied before this one: `setup-foundation`.

## Capabilities

### New Capabilities
- `api-client`: How the web app sends requests to the API and handles failures: cookies, session refresh, request IDs, error normalization, envelope unwrapping, cache defaults and global mutation error feedback.
- `api-contract-pipeline`: How the web app gets its API types and SDK from the backend OpenAPI spec, and keeps them in sync.

### Modified Capabilities
<!-- none -->

## Impact

- New dependencies: `@hey-api/openapi-ts` (dev), the hey-api fetch client package if the installed version ships it separately, `@tanstack/react-query`, `@tanstack/react-query-devtools` (dev only), `nuqs`, `msw` (dev).
- New files: `openapi/openapi.json`, `openapi-ts.config.ts`, `scripts/api-pull.mjs`, `src/api/generated/**`, `src/types/api.ts`, `src/lib/{api-client,api-error,auth-events,query-client,notify}.ts`, `src/app/providers.tsx`, `src/test/msw/**`.
- Root layout renders `<Providers>`. See design.md decision 1 for why it sits in the root layout, not in `(app)`.
