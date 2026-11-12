# Design

## Context

`ci.yml` has `check`, `deploy-preview` and `deploy-production` (`setup-ci-deploy`). `e2e-tests` provides the compose stack, Playwright and the smoke spec. PRD 20.4 gives the outline.

## Goals / Non-Goals

**Goals:**
- Gates that are strict but fast enough (total PR time under 15 minutes).

**Non-Goals:**
- The INP benchmark in CI (PERF-07, P2). Renovate (P2).

## Decisions

### 1. Lighthouse CI
`lighthouserc.json`: `collect.startServerCommand: "pnpm start"`, `numberOfRuns: 3`, `settings.preset` mobile (the default), and `puppeteerScript: "lighthouse/login.js"`, which logs in with the seed user for app routes. `assert.assertions` use `largest-contentful-paint`, `total-blocking-time`, `cumulative-layout-shift`, `categories:performance` and `resource-summary:script:size` per URL through `assertMatrix`. Upload with `target: "temporary-public-storage"` and the GitHub app token for the status links (PERF-05). The job needs the compose stack for data on app routes.

### 2. Budget tuning
After the first green run, set each budget to the measured value plus a small margin, and only tighten later (PRD 18.1.4). Record this in `docs/perf/budgets.md`.

### 3. Drift job
`on: schedule: cron "0 6 * * *"` plus `pull_request`. The diff runs on normalized JSON (`jq -S .`) to avoid key-order noise.

### 4. Smoke and rollback
`smoke` needs `deploy-production` and runs `pnpm e2e:smoke` with `BASE_URL=https://camp.mhabdullah.com`. On `failure()`, run `vercel rollback --token $VERCEL_TOKEN --yes` and fail. The README incident line stays a manual step (PRD 20.7).

### 5. Bundle analyzer
`ANALYZE=true pnpm build` with `@next/bundle-analyzer` wrapping the config. Check that it supports Turbopack builds in Next.js 16. If not, use `next experimental-analyze` or the build output stats as documented in `node_modules/next/dist/docs`. Upload `.next/analyze` as an artifact on `main` only.

### 6. Job graph
`check` → (`e2e`, `lighthouse`) → `deploy-preview`. `contract-drift` runs alone. `main`: `check` → `deploy-production` → `smoke`. Keep `deploy-production` gated on `check` only (the PRD flow), so that a flaky E2E cannot block hotfixes. E2E already ran on the PR.

## Risks / Trade-offs

- [Lighthouse variance on shared runners] → 3 runs with the median, and margins from decision 2.
- [Rollback hides a broken migration] → The web app has no migrations. Backend issues are handled in the backend repo.
