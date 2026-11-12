# Spec Delta

## Purpose

Defines the Project Camp end-to-end suite that runs the web app against a real API, database and mail server, the user flows it proves, and the smoke check that guards production after each deploy.

## ADDED Requirements

### Requirement: Local real-stack environment
`pnpm e2e:up` SHALL start the API image, a MongoDB single-node replica set and Mailpit, and wait until the API health check passes. The suite SHALL seed verified test users before the tests run.

#### Scenario: Start the stack
- **WHEN** a developer runs `pnpm e2e:up`
- **THEN** the API answers `GET /api/v1/healthcheck` and Mailpit receives the API's emails

### Requirement: Core user flows
The suite SHALL prove these flows against the real stack. E2E-01: register, see "Check your inbox", open the link from Mailpit, reach `/projects`, create a project, see the empty board. E2E-02: quick-add a task, drag it to Done, reload, the task is still in Done. E2E-03: the owner adds a member, the member logs in and sees the project. E2E-05: a member does not see "Delete task". E2E-06: the session ends (cookies cleared), the next action goes to `/login?redirect=...`, and after login the user returns to the same page. E2E-07: an unverified user who opens `/projects` goes to `/verify-email`, and an API call from that user returns 403 `EMAIL_NOT_VERIFIED`.

#### Scenario: Registration through email
- **WHEN** E2E-01 runs
- **THEN** it reads the verification link from Mailpit and reaches `/projects`

#### Scenario: Session end
- **WHEN** E2E-06 clears the cookies and clicks a card
- **THEN** the URL is `/login?redirect=...` and after login the same board shows

### Requirement: Real-time proof
E2E-04 SHALL open the same board in two browser contexts (owner and member). When the owner moves a task to Done, the member's board SHALL show it in Done within 2 seconds, with no reload.

#### Scenario: Live move
- **WHEN** the owner drags a task to Done
- **THEN** the member's page shows the card in the Done column within 2 seconds

### Requirement: Production smoke check
`pnpm e2e:smoke` with `BASE_URL` SHALL open `/login`, log in as the E2E user, see `/projects`, and check that the API health check returns 200. It SHALL fail on any step that fails.

#### Scenario: Healthy production
- **WHEN** the smoke check runs against `https://camp.mhabdullah.com`
- **THEN** it passes in under 60 seconds

### Requirement: Stable tests
E2E tests SHALL use role and label selectors, wait on observable UI states instead of fixed sleeps, and be independent of each other.

#### Scenario: Repeat runs
- **WHEN** the suite runs three times in a row
- **THEN** every run passes
