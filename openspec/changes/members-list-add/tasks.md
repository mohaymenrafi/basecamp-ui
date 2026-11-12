# Tasks

## 1. Data

- [ ] 1.1 Pull the spec and check that `listMembers` returns `{ members }` with a populated `user` (backend `ef713d7`); stop and report a difference
- [ ] 1.2 Add `selectSortedMembers` per design decision 1; verify unit tests for role order and username order
- [ ] 1.3 Add the member schema and `useAddMember` per decision 2; verify MSW tests for 201, 404 and 409

## 2. UI

- [ ] 2.1 Build `MembersTable`, `MemberRow` with cell slots, the "You" badge and role badges per decision 4; verify RTL tests for order and the "You" label
- [ ] 2.2 Build `AddMemberDialog` (Email, Role with Admin and Member only) guarded by `can(role, "member.add")`; verify RTL tests that a member sees no button and the role options exclude Owner
- [ ] 2.3 Build `MembersPage` with `QueryBoundary`, skeleton rows, `PageHeader` and `DocumentTitle`, plus the thin route; verify `pnpm build` and the loading and not found (403 and 404) states

## 3. Verification

- [ ] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 3.2 Manual E2E-03: the owner adds a registered user; that user logs in and sees the project; try an unknown email and a duplicate; check keyboard use of the dialog
- [ ] 3.3 P0 release check: run the whole P0 flow on production (`camp.mhabdullah.com`) with two accounts, including the real-time board test
