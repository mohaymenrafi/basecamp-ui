# Proposal

## Why

Component tests mock the API. Only end-to-end tests prove that the real API, cookies, email verification and sockets work together. E2E-04 (two browsers, one board) is the main portfolio proof for real-time updates, and the smoke test protects production after every deploy.

## What Changes

- Add `e2e/docker-compose.yml`: the API image from GHCR (BE-22), MongoDB as a single-node replica set, and Mailpit for email.
- Add Playwright (`playwright.config.ts`, Chromium) with a global setup that waits for the API health check and seeds verified test users.
- Add the E2E flows E2E-01 to E2E-07. E2E-01 reads the verification link from the Mailpit API. E2E-04 uses two browser contexts.
- Add `e2e/smoke.spec.ts` for production: open `/login`, log in as the E2E user, see `/projects`, check `/healthcheck`. Script `pnpm e2e:smoke` with `BASE_URL`.
- Record a short video of E2E-04 for the README.

PRD IDs covered: section 19 (E2E and post-deploy smoke rows), E2E-01 to E2E-07.

Backend dependencies: BE-22 (public GHCR image, E2E seed script, Mailpit SMTP settings).

Changes that must be applied before this one: `component-tests`.

## Capabilities

### New Capabilities
- `e2e-suite`: The end-to-end test suite against a real API: the user flows it proves, its environment, and the production smoke check.

### Modified Capabilities
<!-- none -->

## Impact

- New dependency: `@playwright/test` (dev).
- New files: `e2e/docker-compose.yml`, `e2e/*.spec.ts`, `e2e/support/{mailpit,seed,auth}.ts`, `playwright.config.ts`.
- New scripts: `e2e`, `e2e:smoke`, `e2e:up`, `e2e:down`.
