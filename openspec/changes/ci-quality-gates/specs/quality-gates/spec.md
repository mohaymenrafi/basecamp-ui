# Spec Delta

## Purpose

Defines the automated gates that every Project Camp Web change must pass before merge: API contract drift, plus a bundle report on `main`. E2E, smoke and Lighthouse gates are out of scope (owner decision, 2026-12-09).

## ADDED Requirements

### Requirement: Contract drift check
On every pull request and once a day, CI SHALL compare the production OpenAPI spec with `openapi/openapi.json`. If they differ, the job SHALL fail with "The API contract changed. Run pnpm api:pull and pnpm api:generate."

#### Scenario: Backend changed
- **WHEN** the backend deploys a new field and the frontend spec is not updated
- **THEN** the daily drift job fails with that message

### Requirement: Required checks
A pull request SHALL NOT merge unless `check` and `contract-drift` pass.

#### Scenario: Drift blocks a merge
- **WHEN** `contract-drift` fails on a PR
- **THEN** the PR cannot merge

### Requirement: Bundle report
Every push to `main` SHALL produce a bundle analyzer report stored as a CI artifact.

#### Scenario: Inspect the bundle
- **WHEN** a developer opens the latest `main` run
- **THEN** the bundle report is downloadable
