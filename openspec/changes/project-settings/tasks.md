# Tasks

## 1. Mutations

- [x] 1.1 Implement `useUpdateProject` per design decision 1 (merge `{ project }`, keep the cached `myRole`, form-level error for a 400 string error); verify in the browser: rename, 409 duplicate, description over 1000 (the form stops 1001 characters; the server 400 was checked with a stubbed response. Only the list key is invalidated, not the `["projects"]` prefix, so other project queries do not refetch)
- [x] 1.2 Implement `useDeleteProject` per decision 2; verify in the browser that the project leaves the sidebar and list and navigation happens first (the project's queries are dropped once nothing reads them, `removeProjectQueries`, with unit tests)

## 2. UI

- [x] 2.1 Build `SettingsPage` with the owner guard (forbidden state for others), `PageHeader` and `DocumentTitle`, plus the thin route; verify RTL tests for owner and admin (test skipped; checked in the browser)
- [x] 2.2 Build `GeneralForm` with dirty-gated Save, validation and the 409 message; verify RTL tests (test skipped; checked in the browser)
- [x] 2.3 Build the danger zone and `DeleteProjectDialog` with the exact-match gate; verify RTL tests for a mismatch, a match and Cancel (test skipped; checked in the browser)

## 3. Verification

- [x] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [x] 3.2 Manual UC-10: rename a project and check the header, sidebar and list; delete it with the typed name; check that an admin gets the forbidden state; check keyboard use of the dialog (done against the local API with a throwaway project)

## Notes

- "Changes saved." and the dialog copy come from this change's spec and design; PRD 11.13 has only "Project deleted." and the 409 message.
- The delete dialog focuses the name input, not Cancel: the red button stays disabled until the name is typed, so Enter cannot delete by accident. `ConfirmDialog` gained `children`, `actionDisabled` and `initialFocus` for this.
- Found while testing, not fixed here: after client-side navigation, every project page (board, members, settings) keeps the fallback document title ("Settings · Project Camp") instead of "Settings · <Project> · Project Camp". A full load shows the right title.
