# Proposal

## Why

P1 makes quality automatic: no PR merges if it breaks a user flow, breaks a performance budget, or drifts from the API contract. A bad production deploy is caught and rolled back by the smoke test. This is what the "Required checks" row of PRD 20.5 asks for at P1.

## What Changes

- Add the `e2e` job (after `check`): start the compose stack, install Playwright Chromium, run `pnpm e2e`, and upload traces on failure.
- Add the `lighthouse` job (after `check`): `lighthouserc.json` with the mobile profile, 3 runs per URL (`/login`, `/projects`, `/projects/<seed id>/board`), a puppeteer login script for app routes, assertions for the PRD 18.1.4 budgets, and report links on the PR.
- Add the `contract-drift` job on PRs and daily: compare the production spec with `openapi/openapi.json`.
- Add a bundle analyzer report on `main`, stored as an artifact.
- Add the `smoke` job after `deploy-production`. On failure: fail the job and run `vercel rollback`.
- Make `deploy-preview` wait for `e2e` and `lighthouse`, and make `e2e`, `lighthouse` and `contract-drift` required checks.

PRD IDs covered: PERF-04, PERF-05, PERF-06, 18.1.4 (assertions), 13.5 (drift check), 20.3 (P1 parts), 20.4 (`contract-drift`, `e2e`, `lighthouse`, `smoke`), 20.5 (required checks).

Backend dependencies: BE-22.

Changes that must be applied before this one: `e2e-tests`.

## Capabilities

### New Capabilities
- `quality-gates`: The automated checks that must pass before merge and after deploy: user flows, performance budgets, contract drift, and the production smoke test with rollback.

### Modified Capabilities
<!-- none -->

## Impact

- New dependencies: `@lhci/cli`, `@next/bundle-analyzer` (dev).
- New files: `lighthouserc.json`, `lighthouse/login.js` (puppeteer script).
- `.github/workflows/ci.yml` gains four jobs, plus a `schedule` trigger for drift. GitHub secrets: `LHCI_GITHUB_APP_TOKEN`, `E2E_USER`, `E2E_PASSWORD`, `API_SPEC_URL`.
