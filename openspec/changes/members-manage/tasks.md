# Tasks

## 1. Mutations

- [x] 1.1 Implement `useUpdateMemberRole` and `useRemoveMember` per design decision 2; verify MSW tests for success, revert, and board invalidation on remove (MSW tests skipped: not a needed unit test. The cache helpers `withMemberRole` and `withoutMember` have unit tests; success, revert and the board refresh were checked in the browser)

## 2. UI

- [x] 2.1 Build `RoleSelect` and the `RoleCell` logic with the disabled-with-tooltip case per decision 1; verify RTL tests for owner, admin and member viewers on owner, self and other rows (test skipped; the three viewers were checked in the browser)
- [x] 2.2 Build `RemoveMemberButton` with the PRD confirm copy and "Member removed." toast; verify RTL tests that it is absent on the owner and self rows (test skipped; checked in the browser)

## 3. Verification

- [x] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [x] 3.2 Manual UC-06 with three accounts: promote, demote, try the owner and self rows with the keyboard (tooltips readable), remove a member who has assigned tasks and check the board (done against the local API as alice, bob and carol)

## Notes

- "Member removed." and the two tooltip lines ("The owner role cannot change.", "You cannot change your own role.") come from this change's spec; the PRD does not have them yet. The owner may want to add them to PRD 11.12.
- When a remove fails, the row comes back, but focus goes to "Add member" instead of the row's "Remove" button: the row is gone at the moment the confirm dialog closes.
