# Design

## Context

Vitest, RTL, user-event and MSW were set up in `setup-foundation` and `setup-api-client`. Tests exist per change but use ad-hoc helpers.

## Goals / Non-Goals

**Goals:**
- One harness and one way to write tests.

**Non-Goals:**
- E2E (`e2e-tests`). Visual regression.

## Decisions

### 1. `renderWithProviders`
A fresh QueryClient per test (`retry: false`, `gcTime: Infinity`), the nuqs `NuqsTestingAdapter` with `searchParams`, the sonner `Toaster`, and a mocked `next/navigation` router exposed for assertions. It returns `user` from `userEvent.setup({ advanceTimers })`.

### 2. Factories and presets
Factories return typed domain objects with sensible defaults and overrides. Presets: `apiError(status, code, errors?)`, `networkError()`, and `delayed(ms, response)`. Fixtures live in one place, so a contract change touches one file.

### 3. Coverage
`@vitest/coverage-v8` with per-glob thresholds in `vitest.config.ts`. The generated folder, `src/app/**` route files and `src/components/ui/**` are excluded.

### 4. Conventions (`docs/testing.md`)
Query by role and label text, never by class. One behavior per test. Fake timers only around debounce, polling and cooldown logic. No snapshots.

## Risks / Trade-offs

- [Thresholds block urgent fixes] → The thresholds apply to core logic only, not to UI files.
