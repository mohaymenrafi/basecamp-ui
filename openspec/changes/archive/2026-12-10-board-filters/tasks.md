# Tasks

## 1. Logic

- [x] 1.1 Implement `filterTasks` per design decision 2; verify unit tests for case-insensitive search, me, none, member id and combined filters (test skipped). `filter-tasks.ts` also exports `createTaskMatcher`, so the search text is lowercased once per filter change.
- [x] 1.2 Add the `q` and `assignee` parsers with `history: "replace"`; verify that a URL with both params parses (checked in the browser with `?q=zzz&assignee=unassigned`)

## 2. UI

- [x] 2.1 Build `SearchBox` with local state, the 150 ms debounced URL write and the clear button (Escape also clears); verify an RTL test with fake timers that the URL updates after 150 ms and the input updates at once, and that Clear and Escape both remove `q` (test skipped). nuqs 2.10 has `limitUrlUpdates: debounce(150)`: the hook state updates at once and only the URL write waits, so the nuqs state is the input's local state and no second copy is kept. Clear and Escape write the URL at once. Checked in the browser.
- [x] 2.2 Build `AssigneeFilter` with All, Me, Unassigned and members (with avatars) and the neutral active state; verify an RTL test of the options and the URL value (test skipped). The trigger shows "Assignee: All", "Assignee: Me", "Unassigned" or the member's avatar and name; its accessible name always starts with "Assignee:".
- [x] 2.3 Pass deferred filters into the column selectors, dim lanes while stale, and use filtered counts; verify an RTL test that the counts match the visible cards (test skipped). `Board` memoizes one `filters` object from the deferred values; each memoized `Column` builds its selector with `useMemo` on it (`columnSelector` in `columns.ts`, the module-level selector when nothing filters). Counts matched the cards in the browser.
- [x] 2.4 Add the "No tasks match the filters." state with "Clear filters"; verify an RTL test that the button clears both params (test skipped). Checked in the browser.

## 3. Verification

- [x] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass (`pnpm test` skipped: tests are paused; lint, typecheck, format:check and build pass)
- [ ] 3.2 With 100 seeded tasks and 4× CPU throttling in DevTools, type quickly in the search box and check that the Performance panel shows no interaction above 200 ms; record the number for the performance case study (open: needs DevTools CPU throttling, which the agent browser does not have; for the owner)
- [x] 3.3 Open a filtered board URL in a new tab and check that the filters restore; check keyboard use of both controls
