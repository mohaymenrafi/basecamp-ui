# Design

## Context

`ci.yml` has `check`, `deploy-preview` and `deploy-production` (`setup-ci-deploy`). PRD 20.4 gives the outline. Owner decision 2026-12-09: no E2E, smoke or Lighthouse jobs; unit tests run inside `check`.

## Goals / Non-Goals

**Goals:**
- Catch contract drift between the deployed API and the pinned spec.
- Keep the PR check time short.

**Non-Goals:**
- E2E, smoke tests, Lighthouse CI (removed). The INP benchmark (PERF-07, P2). Renovate (P2).

## Decisions

### 1. Drift job
`on: schedule: cron "0 6 * * *"` plus `pull_request`. Fetch `${API_SPEC_URL}`, and diff normalized JSON (`jq -S .`) against `openapi/openapi.json` to avoid key-order noise. On a difference, fail with "The API contract changed. Run pnpm api:pull and pnpm api:generate."

### 2. Bundle analyzer
`ANALYZE=true pnpm build` with `@next/bundle-analyzer` wrapping the config. Check that it supports Turbopack builds in Next.js 16. If not, use `next experimental-analyze` or the build output stats as documented in `node_modules/next/dist/docs`. Upload the report as an artifact on `main` only.

### 3. Job graph
`check` → `deploy-preview`. `contract-drift` runs alone. `main`: `check` → `deploy-production`.

## Risks / Trade-offs

- [No automated flow or performance gate] → Owner decision. Flows are checked by hand in the browser per change; performance is measured by hand for the case study, and Web Vitals are reported from production.
- [The drift job fails when the backend deploys first] → Intended: it tells the frontend to pull the spec.
