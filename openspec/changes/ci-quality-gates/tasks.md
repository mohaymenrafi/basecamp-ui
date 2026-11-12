# Tasks

## 1. E2E and drift jobs

- [ ] 1.1 Add the `e2e` job (compose up, Playwright Chromium, `pnpm e2e`, upload traces on failure); verify on a PR that it passes, and fails when a test is broken on purpose
- [ ] 1.2 Add the `contract-drift` job with the daily schedule and normalized diff per design decision 3; verify that it fails after editing `openapi/openapi.json` by hand on a test branch

## 2. Lighthouse

- [ ] 2.1 Add `@lhci/cli`, `lighthouserc.json` and `lighthouse/login.js` per decision 1; verify that `pnpm exec lhci autorun` passes locally against the compose stack
- [ ] 2.2 Add the `lighthouse` job with report links on the PR; verify that the links appear and that a deliberate 200 KB import on `/login` fails the job
- [ ] 2.3 Tune the budgets to measured values plus margin and document them in `docs/perf/budgets.md` per decision 2

## 3. Deploy gates

- [ ] 3.1 Make `deploy-preview` need `e2e` and `lighthouse`; verify on a PR
- [ ] 3.2 Add the `smoke` job with rollback per decision 4; verify by running the rollback step once by hand on a known-good deploy
- [ ] 3.3 Add the bundle analyzer report on `main` per decision 5; verify that the artifact is downloadable
- [ ] 3.4 Add `e2e`, `lighthouse` and `contract-drift` to the required checks in branch protection; verify on a PR

## 4. Verification

- [ ] 4.1 Run one full PR → merge → deploy → smoke cycle and record the total PR check time (target under 15 minutes)
