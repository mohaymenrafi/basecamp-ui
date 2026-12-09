# Tasks

## 1. Drift

- [ ] 1.1 Add the `contract-drift` job with the daily schedule and normalized diff per design decision 1; verify that it fails after editing `openapi/openapi.json` by hand on a test branch

## 2. Bundle report

- [ ] 2.1 Add the bundle analyzer report on `main` per decision 2; verify that the artifact is downloadable

## 3. Required checks

- [ ] 3.1 Add `contract-drift` to the required checks in branch protection, beside `check`; verify on a PR

## 4. Verification

- [ ] 4.1 Run one PR → merge → deploy cycle and confirm both jobs run in the expected order
