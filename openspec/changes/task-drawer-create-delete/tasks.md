# Tasks

## 1. Create

- [x] 1.1 Add `features/tasks/schemas.ts` with the create schema; verify unit tests for the limits
- [x] 1.2 Wire "New task" in the board header to `setTask("new")` and branch `TaskDrawer` on `new`; verify an RTL test that create mode opens with the title focused (test skipped: no RTL tests; checked in the browser)
- [x] 1.3 Build `TaskCreateForm` per design decisions 2 and 4; verify MSW tests that a create with all fields sends the right body, inserts the card and switches to view mode (test skipped: no MSW tests; the cache insert has a unit test in `cache.test.ts`)

## 2. Delete

- [x] 2.1 Implement `useDeleteTask` per decision 3; verify MSW tests that the caches drop the task and the toast shows (test skipped: no MSW tests; the deferred detail removal has a unit test in `cache.test.ts`)
- [x] 2.2 Build `DeleteTaskButton` with the `can()` guard and `ConfirmDialog` copy; verify RTL tests that a member sees no button and an admin can confirm and cancel (test skipped: no RTL tests; checked in the browser)

## 3. Verification

- [x] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [x] 3.2 Manual: create a task with all fields as a member; delete it as the owner; log in as a member and confirm there is no delete control (E2E-05); check keyboard use of the form and the confirm dialog
  - Checked 2026-12-10 against the local API, as `alice`. Owner ("Website Redesign"): "New task" and a direct `?task=new` link open create mode with the title focused and Status Backlog; an empty submit shows "Enter a title." and sends nothing; a create with title, To do, assignee Bob Smith and a description sends one `POST` (201), puts the card in To do and switches the drawer to the task (URL replaced). "Delete task" opens the dialog with the PRD copy, focus on Cancel; Enter cancels and focus returns to "Delete task"; confirm sends one `DELETE` (200) with no detail refetch, closes the drawer, removes the card, shows "Task deleted." and focuses "New task". Member ("Mobile App"): create with Enter works; the drawer has no "Delete task" and no empty footer; Escape closes and focus returns to "New task". Status select by keyboard (Enter, arrows, Enter) works.
  - Not checked: the 400 "Assigned user is not a member of the project" path (needs a member removed between opening the form and submitting).
  - Left for the owner: the drawer and dialog with reduced motion on, and a Performance panel trace of create and delete (the browser pane was hidden, so animation timing was not measurable).
