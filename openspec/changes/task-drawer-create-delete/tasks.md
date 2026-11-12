# Tasks

## 1. Create

- [ ] 1.1 Add `features/tasks/schemas.ts` with the create schema; verify unit tests for the limits
- [ ] 1.2 Wire "New task" in the board header to `setTask("new")` and branch `TaskDrawer` on `new`; verify an RTL test that create mode opens with the title focused
- [ ] 1.3 Build `TaskCreateForm` per design decisions 2 and 4; verify MSW tests that a create with all fields sends the right body, inserts the card and switches to view mode

## 2. Delete

- [ ] 2.1 Implement `useDeleteTask` per decision 3; verify MSW tests that the caches drop the task and the toast shows
- [ ] 2.2 Build `DeleteTaskButton` with the `can()` guard and `ConfirmDialog` copy; verify RTL tests that a member sees no button and an admin can confirm and cancel

## 3. Verification

- [ ] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 3.2 Manual: create a task with all fields as a member; delete it as the owner; log in as a member and confirm there is no delete control (E2E-05); check keyboard use of the form and the confirm dialog
