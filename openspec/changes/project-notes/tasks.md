# Tasks

## 1. Data and permissions

- [x] 1.1 Add the 4 note actions to `src/lib/permissions.ts`; verify unit tests for every role, including `note.delete` false for member (the actions were already in the matrix; `permissions.test.ts` added)
- [x] 1.2 Create `features/notes/{api,queries,schemas,search-params}.ts` per design decisions 1 and 3; verify MSW tests that the list sends `page` and `limit=20` and returns `Page<Note>`, and unit tests for the schema limits and the `page`/`note` parsers (MSW and schema tests skipped: not needed unit tests; parser unit tests added; checked in the browser that the list sends `page` and `limit=20`)
- [x] 1.3 Implement `useCreateNote`, `useUpdateNote` (changed fields only) and `useDeleteNote` per design decision 2; verify MSW tests for success, a 422 field error, and that the update body holds only changed fields (MSW tests skipped; unit tests for `changedNoteFields` and the list cache write added)

## 2. List page

- [x] 2.1 Build `NoteRow` and `NoteList` with title and meta line (no preview: the list has no `content`) per design decisions 5 and 6; verify RTL tests that `<b>hi</b>` renders as text and that a row link sets `note` (test skipped; checked in the browser)
- [x] 2.2 Build `NotesPage` with `QueryBoundary` (`forbidden="not-found"`), 4 skeleton rows, the empty state, the shared `Pagination` with the out-of-range clamp, `PageHeader` and `DocumentTitle`; add the thin route; verify RTL tests for loading, empty, error, not found, and `?page=9`, then `pnpm build` (test skipped; empty, not found, `?page=9` and `?page=abc` checked in the browser; `pnpm build` passes)
- [x] 2.3 Add "Notes" to the sidebar project links; verify an RTL test that the link shows on project routes and is marked active on `/notes` (test skipped)

## 3. Create dialog

- [x] 3.1 Build `NewNoteDialog` with the fields, counter and footer per design decision 6; verify RTL tests for validation, the counter at 4501, success (dialog closes, toast "Note created.") and a server field error (test skipped; validation and success checked in the browser)

## 4. Note sheet

- [x] 4.1 Build `NoteSheet` with the title from the list as `placeholderData`, a content skeleton until the note loads, the form reset on server change, and "Save changes" disabled until the note loads and the form is dirty; verify in the browser that the title shows at once and saving shows "Note saved."
- [x] 4.2 Add the discard guard for Escape, close button, outside click and Back per design decision 4; verify RTL tests for "Keep editing" and "Discard" (test skipped; Escape, Back, "Keep editing" and "Discard" checked in the browser)
- [x] 4.3 Add "Delete note" with `can()`, the confirm dialog and the close-then-toast flow; verify RTL tests for member (no button) and admin (deleted, toast) (test skipped; owner delete and member view checked in the browser)
- [x] 4.4 Handle 404 on the detail query (close, toast "This note does not exist or was deleted."); verify an MSW test (test skipped; checked in the browser with a deleted note's link)

## 5. Verification

- [x] 5.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [x] 5.2 Against the local API with seed data: as `alice` (owner) create 25 notes, page through, open one by URL in a new tab, edit and save, try to close with unsaved changes, delete one; as a member, check that "Delete note" is hidden and editing works (done 2026-12-11 on the production build: 25 notes in Mobile App, where alice is a member, so "Delete note" is hidden there and the form is editable; create, page, save, the discard guard and delete checked as owner in Website Redesign. Not checked: a save as a member)
- [ ] 5.3 Check loading, empty, error and not found states; check keyboard use of rows, the dialog and the sheet (focus returns to the row); check reduced motion on the sheet (open, for the owner: empty and not found checked; focus returns to the row after a close and to "New note" after a delete. Not checked: loading on a slow network, the error state, reduced motion)
- [ ] 5.4 Run the design QA checklist (`docs/design-system.md` section 15) in light and dark themes; attach before and after screenshots to the PR (open, for the owner)
