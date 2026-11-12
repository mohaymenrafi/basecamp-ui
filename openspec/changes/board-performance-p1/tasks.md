# Tasks

## 1. Prefetch

- [ ] 1.1 Implement `prefetchBoard` and call it from sidebar rows and project cards on pointer enter and focus; verify with an MSW test that a hover starts the three requests and a fresh cache sends none

## 2. Lazy drawer

- [ ] 2.1 Record the "before" numbers (board first-load JS, first drawer open INP at 4× throttle) in `docs/perf/board.md`
- [ ] 2.2 Switch the board and list pages to the `next/dynamic` drawer with `preloadDrawer` on card pointer enter and focus per design decision 2; verify in the build output that the drawer is in a separate chunk and that a deep link with `?task=` still opens it
- [ ] 2.3 Record the "after" numbers in `docs/perf/board.md`

## 3. Column renders

- [ ] 3.1 With the React Profiler, trigger a socket update in one column and confirm the other columns do not render; record a screenshot and the counts in `docs/perf/board.md`

## 4. Verification

- [ ] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 4.2 Check that the board route stays within its 230 KB first-load budget
