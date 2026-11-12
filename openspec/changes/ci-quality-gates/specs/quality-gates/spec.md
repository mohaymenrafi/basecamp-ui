# Spec Delta

## Purpose

Defines the automated gates that every Project Camp Web change must pass before merge and after deploy: real user flows, performance budgets, API contract drift, and a production smoke test with rollback.

## ADDED Requirements

### Requirement: E2E gate
Every pull request SHALL run the E2E suite against the real stack after `check` passes. A failure SHALL block the merge and attach the Playwright traces to the run.

#### Scenario: Broken flow
- **WHEN** a PR breaks the login redirect
- **THEN** the `e2e` job fails, the trace is downloadable, and the PR cannot merge

### Requirement: Performance budget gate
Every pull request SHALL run Lighthouse with the mobile profile, 3 runs per URL using the median, on `/login`, `/projects` and a seeded board. It SHALL assert these budgets: `/login` LCP ≤ 2.0 s, TBT ≤ 100 ms, CLS ≤ 0.05, score ≥ 95, first-load JS ≤ 130 KB; `/projects` LCP ≤ 2.5 s, TBT ≤ 200 ms, CLS ≤ 0.05, score ≥ 90, first-load JS ≤ 180 KB; board LCP ≤ 2.5 s, TBT ≤ 200 ms, CLS ≤ 0.05, score ≥ 90, first-load JS ≤ 230 KB. A failed assertion SHALL block the merge. The report links SHALL appear on the PR.

#### Scenario: Budget broken
- **WHEN** a PR adds a large library to the login page and its JS exceeds 130 KB
- **THEN** the `lighthouse` job fails and the PR cannot merge

#### Scenario: Report links
- **WHEN** the `lighthouse` job finishes
- **THEN** the PR shows links to the reports

### Requirement: Contract drift check
On every pull request and once a day, CI SHALL compare the production OpenAPI spec with `openapi/openapi.json`. If they differ, the job SHALL fail with "The API contract changed. Run pnpm api:pull and pnpm api:generate."

#### Scenario: Backend changed
- **WHEN** the backend deploys a new field and the frontend spec is not updated
- **THEN** the daily drift job fails with that message

### Requirement: Preview after gates
A preview deploy SHALL run only after `check`, `e2e` and `lighthouse` pass.

#### Scenario: Failing E2E
- **WHEN** `e2e` fails on a PR
- **THEN** no preview deploy runs

### Requirement: Smoke test and rollback
After every production deploy, CI SHALL run the smoke test against production. If it fails, the job SHALL fail and roll production back to the previous deploy.

#### Scenario: Bad deploy
- **WHEN** a deploy breaks login on production
- **THEN** the smoke job fails and production serves the previous deploy

### Requirement: Bundle report
Every push to `main` SHALL produce a bundle analyzer report stored as a CI artifact.

#### Scenario: Inspect the bundle
- **WHEN** a developer opens the latest `main` run
- **THEN** the bundle report is downloadable
