# Tasks

Owner decision (2026-12-10): ship the README now and keep the measured studies for the
second iteration. Real-time is deferred, `board-performance-p1` is not applied yet, and
field data needs about a week of use. Open items below say what is left.

## 1. Debug mode

- [x] 1.1 Implement `WebVitalsDebug` per design decision 1; verify that `?vitals=debug` in `pnpm dev` logs the INP phases on a drawer open, and that the production build output has no `web-vitals/attribution` chunk (checked: a card click logged the target and its three phases; `.next/static` has no attribution code. The `import()` sits behind a `NODE_ENV` check inside the effect, because the JSX guard alone still emitted the chunk)

## 2. Measurements

- [ ] 2.1 Measure the waterfall study on a throwaway branch per decision 2; record the numbers, method and date in `docs/perf/waterfall.md` (open: second iteration)
- [ ] 2.2 Measure the board responsiveness study on a throwaway branch per decision 2; record it in `docs/perf/board.md` (open: second iteration)
- [ ] 2.3 Collect field p75 from Speed Insights per decision 3; take screenshots of Speed Insights and of a Lighthouse report into `docs/media/` (open: needs a week of field data and a DevTools Lighthouse run by the owner. Lab numbers from a scripted Chrome run are in `docs/perf/lab-2026-12-10.md` meanwhile)

## 3. README

- [x] 3.1 Write the README per decision 4, with the quick start, the real-time video, the demo note and the Incidents section; verify that a person who has not seen the project reaches the demo board in under 2 minutes (done without the real-time video, which waits for the socket work. The demo note does not claim a nightly reset, because the backend has none)
- [ ] 3.2 Write the Performance section with the table and the three studies (before, change, after, PR link); verify that every number has a source note in `docs/perf/` (partly: the table has lab values with a source note; field p75, the Lighthouse score and the three studies are open)

## 4. Verification

- [x] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 4.2 Final P1 check: walk through every P1 row of PRD section 3 and confirm that it is done or listed as skipped with a reason (open: P1 is not complete yet)
