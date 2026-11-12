# Tasks

## 1. Mutations

- [ ] 1.1 Implement `useUpdateMemberRole` and `useRemoveMember` per design decision 2; verify MSW tests for success, revert, and board invalidation on remove

## 2. UI

- [ ] 2.1 Build `RoleSelect` and the `RoleCell` logic with the disabled-with-tooltip case per decision 1; verify RTL tests for owner, admin and member viewers on owner, self and other rows
- [ ] 2.2 Build `RemoveMemberButton` with the PRD confirm copy and "Member removed." toast; verify RTL tests that it is absent on the owner and self rows

## 3. Verification

- [ ] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 3.2 Manual UC-06 with three accounts: promote, demote, try the owner and self rows with the keyboard (tooltips readable), remove a member who has assigned tasks and check the board
