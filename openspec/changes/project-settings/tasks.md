# Tasks

## 1. Mutations

- [ ] 1.1 Implement `useUpdateProject` with the BE-13 adapter per design decision 1; verify MSW tests for both response shapes and 409
- [ ] 1.2 Implement `useDeleteProject` per decision 2; verify an MSW test that the caches drop the project and navigation happens first

## 2. UI

- [ ] 2.1 Build `SettingsPage` with the owner guard (forbidden state for others), `PageHeader` and `DocumentTitle`, plus the thin route; verify RTL tests for owner and admin
- [ ] 2.2 Build `GeneralForm` with dirty-gated Save, validation and the 409 message; verify RTL tests
- [ ] 2.3 Build the danger zone and `DeleteProjectDialog` with the exact-match gate; verify RTL tests for a mismatch, a match and Cancel

## 3. Verification

- [ ] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 3.2 Manual UC-10: rename a project and check the header, sidebar and list; delete it with the typed name; check that an admin gets the forbidden state; check keyboard use of the dialog
