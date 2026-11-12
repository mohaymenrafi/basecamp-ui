# Tasks

## 1. Debug mode

- [ ] 1.1 Implement `WebVitalsDebug` per design decision 1; verify that `?vitals=debug` in `pnpm dev` logs the INP phases on a drawer open, and that the production build output has no `web-vitals/attribution` chunk

## 2. Measurements

- [ ] 2.1 Measure the waterfall study on a throwaway branch per decision 2; record the numbers, method and date in `docs/perf/waterfall.md`
- [ ] 2.2 Measure the board responsiveness study on a throwaway branch per decision 2; record it in `docs/perf/board.md`
- [ ] 2.3 Collect field p75 from Speed Insights per decision 3; take screenshots of Speed Insights and of a Lighthouse report into `docs/media/`

## 3. README

- [ ] 3.1 Write the README per decision 4, with the quick start, the real-time video, the demo note and the Incidents section; verify that a person who has not seen the project reaches the demo board in under 2 minutes
- [ ] 3.2 Write the Performance section with the table and the three studies (before, change, after, PR link); verify that every number has a source note in `docs/perf/`

## 4. Verification

- [ ] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 4.2 Final P1 check: walk through every P1 row of PRD section 3 and confirm that it is done or listed as skipped with a reason
