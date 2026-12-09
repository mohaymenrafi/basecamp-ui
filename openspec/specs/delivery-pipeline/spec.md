# delivery-pipeline Specification

## Purpose
Defines how Project Camp Web moves from a pull request to production: every change is checked, production deploys only after checks pass, previews exist for visual review, and a bad release can be rolled back.

## Requirements

### Requirement: Checks on every pull request
Every pull request and every push to `main` SHALL run a `check` job that installs with a frozen lockfile and runs lint, typecheck, unit tests, the design-token contrast check (`pnpm check:contrast`) and build. A failed `check` SHALL block the merge. A newer run on the same ref SHALL cancel the older run.

#### Scenario: Failing test blocks merge
- **WHEN** a pull request has a failing unit test
- **THEN** the `check` job fails and the pull request cannot be merged

#### Scenario: New push cancels old run
- **WHEN** a developer pushes twice to the same pull request within a minute
- **THEN** the first run is cancelled

### Requirement: Production deploys only after CI
A push to `main` SHALL deploy to production only after `check` passes. Vercel SHALL NOT deploy automatically from Git. Production SHALL be served at `https://camp.mhrafi.dev`.

#### Scenario: Green main deploys
- **WHEN** a squash merge to `main` passes `check`
- **THEN** the production deploy runs and `https://camp.mhrafi.dev` serves the new build

#### Scenario: Red main does not deploy
- **WHEN** `check` fails on `main`
- **THEN** no production deploy runs

### Requirement: Preview deploys on pull requests
Every pull request SHALL get a preview deploy after `check` passes, and the pipeline SHALL comment the preview URL on the pull request.

#### Scenario: Preview URL comment
- **WHEN** `check` passes on a pull request
- **THEN** a comment with the preview URL appears on the pull request

### Requirement: Documented rollback
The repository SHALL document how to roll back production: roll back or promote an earlier deploy in Vercel, open a revert PR so that `main` matches production, and add one line to the README "Incidents" section.

#### Scenario: Developer needs to roll back
- **WHEN** a developer opens `docs/deploy.md`
- **THEN** it lists the three rollback steps
