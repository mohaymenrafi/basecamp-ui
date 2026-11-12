# Tasks

## 1. Logic

- [ ] 1.1 Implement `filterTasks` per design decision 2; verify unit tests for case-insensitive search, me, none, member id and combined filters
- [ ] 1.2 Add the `q` and `assignee` parsers with `history: "replace"`; verify that a URL with both params parses

## 2. UI

- [ ] 2.1 Build `SearchBox` with local state, the 150 ms debounced URL write and the clear button (Escape also clears); verify an RTL test with fake timers that the URL updates after 150 ms and the input updates at once, and that Clear and Escape both remove `q`
- [ ] 2.2 Build `AssigneeFilter` with All, Me, Unassigned and members (with avatars) and the neutral active state; verify an RTL test of the options and the URL value
- [ ] 2.3 Pass deferred filters into the column selectors, dim lanes while stale, and use filtered counts; verify an RTL test that the counts match the visible cards
- [ ] 2.4 Add the "No tasks match the filters." state with "Clear filters"; verify an RTL test that the button clears both params

## 3. Verification

- [ ] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 3.2 With 100 seeded tasks and 4× CPU throttling in DevTools, type quickly in the search box and check that the Performance panel shows no interaction above 200 ms; record the number for the performance case study
- [ ] 3.3 Open a filtered board URL in a new tab and check that the filters restore; check keyboard use of both controls
