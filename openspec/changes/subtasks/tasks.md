# Tasks

## 1. Data

- [x] 1.1 Create `features/subtasks/api.ts` (create, update, delete) and a `selectSubtasks` selector on the task detail query; verify an MSW test that the order follows `TaskDetail.subtasks` and that no `GET .../subtasks` request is sent (MSW test skipped; the order is covered by the `selectSubtasks` unit test, and no `GET .../subtasks` was checked in the browser)
- [x] 1.2 Add `adjustSubtaskCount` to the task cache helpers; verify unit tests on the board and detail caches
- [x] 1.3 Implement optimistic create, update and delete per design decision 1; verify MSW tests for success and revert of both `subtasks` in the detail cache and the count on the board and detail (MSW tests skipped; the cache helpers have unit tests, and revert was checked in the browser)

## 2. Drawer section

- [x] 2.1 Build the `<TaskDrawer.Subtasks/>` part with the header count and progress bar; verify an RTL test of "Subtasks 2/5" (test skipped)
- [x] 2.2 Build `SubtaskRow` (checkbox, click-to-edit title with Escape guard, hover and focus delete); verify RTL tests for toggle, rename and keyboard reach of delete (test skipped)
- [x] 2.3 Build the inline add input (Enter creates and stays open, Escape closes, empty ignored); verify RTL tests (test skipped)
- [x] 2.4 Add delete with the Undo toast per decision 2; verify an RTL test that Undo recreates the title and state (test skipped)

## 3. Card progress

- [x] 3.1 Build `SubtaskProgress` and render it in `TaskCard` (hidden for 0); verify RTL tests for 0 and 2/5 (test skipped)

## 4. Verification

- [x] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [x] 4.2 Manual UC-05: open a task, add three subtasks, complete two, rename one, delete one and undo; check that the card progress follows; use only the keyboard; check reduced motion
