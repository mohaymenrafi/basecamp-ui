# Spec Delta

## Purpose

Defines what the Project Camp Web component and unit test suite guarantees: the risky flows it covers, how it mocks the API, and the minimum coverage it keeps on core logic.

## ADDED Requirements

### Requirement: Risky flows are covered
The suite SHALL include component tests, with the API mocked at the network layer, for: login form errors (wrong credentials, 422, 429, network), create project 409, board drag success and revert, task drawer description autosave (saving, saved, error with retry), and member add errors (404, 409).

#### Scenario: Drag revert test
- **WHEN** the board drag test runs with the update request mocked to return 500
- **THEN** the test asserts that the card returns to its old column and the error toast shows

### Requirement: Network-level mocking
Component tests SHALL mock the API with MSW handlers at the network layer. They SHALL NOT mock the API client or feature `api.ts` modules.

#### Scenario: New feature test
- **WHEN** a developer writes a test for a new screen
- **THEN** it uses the shared render helper and MSW handlers

### Requirement: Coverage thresholds
`pnpm test --run --coverage` SHALL fail when line coverage drops below 90 % for `src/lib/**`, or below 80 % for the feature `api.ts`, `mutations.ts` and `cache.ts` files.

#### Scenario: Coverage drop
- **WHEN** a change removes the tests of `safe-redirect.ts`
- **THEN** the coverage run fails

### Requirement: Fast and deterministic
The full suite SHALL run in under 60 seconds in CI and SHALL NOT depend on real timers, a real network or test order.

#### Scenario: Shuffled run
- **WHEN** the suite runs with `--sequence.shuffle`
- **THEN** every test passes
