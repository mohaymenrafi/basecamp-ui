# Tasks

## 1. Mutations

- [ ] 1.1 Implement `useUpdateProject` per design decision 1 (merge `{ project }`, keep the cached `myRole`, form-level error for a 400 string error); verify in the browser: rename, 409 duplicate, description over 1000
- [ ] 1.2 Implement `useDeleteProject` per decision 2; verify in the browser that the project leaves the sidebar and list and navigation happens first

## 2. UI

- [ ] 2.1 Build `SettingsPage` with the owner guard (forbidden state for others), `PageHeader` and `DocumentTitle`, plus the thin route; verify RTL tests for owner and admin
- [ ] 2.2 Build `GeneralForm` with dirty-gated Save, validation and the 409 message; verify RTL tests
- [ ] 2.3 Build the danger zone and `DeleteProjectDialog` with the exact-match gate; verify RTL tests for a mismatch, a match and Cancel

## 3. Verification

- [ ] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 3.2 Manual UC-10: rename a project and check the header, sidebar and list; delete it with the typed name; check that an admin gets the forbidden state; check keyboard use of the dialog
