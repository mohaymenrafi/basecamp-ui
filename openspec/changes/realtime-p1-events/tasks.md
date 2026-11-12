# Tasks

## 1. Handlers

- [ ] 1.1 Implement `task:bulk-deleted` by reusing the delete handler; verify a unit test
- [ ] 1.2 Implement the subtask handlers per design decision 3; verify unit tests for create, update (stale and fresh) and delete, including the count
- [ ] 1.3 Implement the member handlers per decision 4; verify unit tests for the invalidated keys, including the current-user role case
- [ ] 1.4 Implement `project:updated` and `project:deleted` with `leaveProjectIfOpen` per decision 2; verify unit tests and an RTL test of the navigation and toast
- [ ] 1.5 Implement `project:access-granted` and `project:access-revoked` as user-room handlers per decision 1; verify unit tests and an RTL test that no project data stays after revoke

## 2. Verification

- [ ] 2.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 2.2 Manual with two browsers: check a subtask, demote and remove a member, rename and delete a project, and add a user; check each toast and that a removed member is moved off the board at once
