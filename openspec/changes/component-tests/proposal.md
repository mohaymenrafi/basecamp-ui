# Proposal

## Why

Each feature change added its own tests, but PRD section 19 names a P1 component suite that must cover the riskiest flows end to end at the component level, with the API mocked at the network layer. A consistent harness, shared fixtures and coverage thresholds keep these tests useful as the app grows.

## What Changes

- Add shared test utilities: `renderWithProviders` (QueryClient, nuqs testing adapter, Toaster, a mocked router), typed MSW fixture factories (`makeTask`, `makeProject`, `makeMember`, `makeUser`), and handler presets for each status code.
- Audit and fill the five PRD component flows: login form errors, create project 409, board drag success and revert, task drawer autosave, member add errors.
- Add coverage reporting with thresholds for `src/lib/**` and `src/features/**/api.ts`, `mutations.ts` and `cache.ts`.
- Add `docs/testing.md` with the conventions (what to test where, MSW over module mocks, no snapshot tests).

PRD IDs covered: section 19 (Component row, P1), and section 19 Unit row (completeness check).

Backend dependencies: none.

Changes that must be applied before this one: all M5 feature changes (`subtasks` through `realtime-p1-events`).

## Capabilities

### New Capabilities
- `component-test-suite`: The guarantees of the automated component and unit test suite: which flows it covers, how it mocks the API, and the coverage it keeps.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/test/render.tsx`, `src/test/factories.ts`, `src/test/msw/presets.ts`, `docs/testing.md`.
- `vitest.config.ts` gains coverage settings (`@vitest/coverage-v8`, dev).
