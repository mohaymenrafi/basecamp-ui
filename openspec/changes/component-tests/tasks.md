# Tasks

## 1. Harness

- [ ] 1.1 Build `renderWithProviders` per design decision 1 and migrate two existing tests to it; verify both pass
- [ ] 1.2 Add factories and MSW presets per decision 2; migrate existing fixtures; verify `pnpm test --run` passes

## 2. PRD flows

- [ ] 2.1 Audit the five PRD component flows against existing tests and list the gaps in the PR description
- [ ] 2.2 Fill the gaps: login errors, create project 409, drag success and revert, drawer autosave states, member add 404 and 409; verify each new test fails when the behavior is broken on purpose

## 3. Coverage and docs

- [ ] 3.1 Add `@vitest/coverage-v8` with the thresholds and exclusions per decision 3; verify that `pnpm test --run --coverage` passes, and fails after deleting one `lib` test
- [ ] 3.2 Write `docs/testing.md` per decision 4

## 4. Verification

- [ ] 4.1 Run the suite with `--sequence.shuffle` three times; all pass in under 60 seconds
- [ ] 4.2 Switch the CI `check` job to run tests with coverage; verify on a PR
