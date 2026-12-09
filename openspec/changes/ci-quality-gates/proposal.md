# Proposal

## Why

P1 makes the API contract safe to depend on: a backend change that the frontend has not pulled must show up in CI, not in production. A bundle report on `main` keeps JavaScript growth visible for the performance case study.

Update 2026-12-09 (owner decision): no E2E tests, no post-deploy smoke test and no Lighthouse CI. Those jobs are out of scope, and `e2e-tests` was removed. This change keeps only the gates that are not tests.

## What Changes

- Add the `contract-drift` job on PRs and daily: compare the production spec with `openapi/openapi.json`.
- Add a bundle analyzer report on `main`, stored as an artifact.
- Make `contract-drift` a required check, beside `check`.

PRD IDs covered: 13.5 (drift check), 20.4 (`contract-drift`), 20.5 (required checks, without `e2e` and `lighthouse`).

Backend dependencies: none (the spec is public at `/api/v1/openapi.json`).

Changes that must be applied before this one: none.

## Capabilities

### New Capabilities
- `quality-gates`: The automated checks that must pass before merge: API contract drift, plus the bundle report on `main`.

### Modified Capabilities
<!-- none -->

## Impact

- New dependency: `@next/bundle-analyzer` (dev), if it supports Turbopack builds (design decision 2).
- `.github/workflows/ci.yml` gains two jobs, plus a `schedule` trigger for drift. GitHub secret: `API_SPEC_URL`.
