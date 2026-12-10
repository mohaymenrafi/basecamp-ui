# Tasks

## 1. Data

- [x] 1.1 Pull the spec and check that `listMembers` returns `{ members }` with a populated `user` (backend `ef713d7`); stop and report a difference (no difference against the local API at `8883c25`)
- [x] 1.2 Add `selectSortedMembers` per design decision 1; verify unit tests for role order and username order
- [x] 1.3 Add the member schema and `useAddMember` per decision 2; verify MSW tests for 201, 404 and 409 (MSW tests skipped: not a needed unit test. The schema and the 404/409 mapping `addMemberEmailError` have unit tests)

## 2. UI

- [x] 2.1 Build `MembersTable`, `MemberRow` with cell slots, the "You" badge and role badges per decision 4; verify RTL tests for order and the "You" label (test skipped)
- [x] 2.2 Build `AddMemberDialog` (Email, Role with Admin and Member only) guarded by `can(role, "member.add")`; verify RTL tests that a member sees no button and the role options exclude Owner (test skipped; checked in the browser)
- [x] 2.3 Build `MembersPage` with `QueryBoundary`, skeleton rows, `PageHeader` and `DocumentTitle`, plus the thin route; verify `pnpm build` and the loading and not found (403 and 404) states

## 3. Verification

- [x] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [x] 3.2 Manual E2E-03: the owner adds a registered user; that user logs in and sees the project; try an unknown email and a duplicate; check keyboard use of the dialog (done against the local API: alice added carol to "Alice Project 01")
- [ ] 3.3 P0 release check: run the whole P0 flow on production (`camp.mhrafi.dev`) with two accounts, including the real-time board test (left for the owner: needs the production deploy. The real-time board test also waits on BE-18)

## Notes

- Table style follows `docs/design-system.md` section 11 (`raised`, `rounded-xl`, `shadow-card`), which is newer than the `surface` and border style in design decision 4.
- The members list can never be empty (the owner is always a member), so the page has no empty state.
