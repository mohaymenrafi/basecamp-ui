# Tasks

## 1. Data and permissions

- [ ] 1.1 Add the 4 note actions to `src/lib/permissions.ts`; verify unit tests for every role, including `note.delete` false for member
- [ ] 1.2 Create `features/notes/{api,queries,schemas,search-params}.ts` per design decisions 1 and 3; verify MSW tests that the list sends `page` and `limit=20` and returns `Page<Note>`, and unit tests for the schema limits and the `page`/`note` parsers
- [ ] 1.3 Implement `useCreateNote`, `useUpdateNote` (changed fields only) and `useDeleteNote` per design decision 2; verify MSW tests for success, a 422 field error, and that the update body holds only changed fields

## 2. List page

- [ ] 2.1 Build `NoteRow` and `NoteList` with title and meta line (no preview: the list has no `content`) per design decisions 5 and 6; verify RTL tests that `<b>hi</b>` renders as text and that a row link sets `note`
- [ ] 2.2 Build `NotesPage` with `QueryBoundary` (`forbidden="not-found"`), 4 skeleton rows, the empty state, the shared `Pagination` with the out-of-range clamp, `PageHeader` and `DocumentTitle`; add the thin route; verify RTL tests for loading, empty, error, not found, and `?page=9`, then `pnpm build`
- [ ] 2.3 Add "Notes" to the sidebar project links; verify an RTL test that the link shows on project routes and is marked active on `/notes`

## 3. Create dialog

- [ ] 3.1 Build `NewNoteDialog` with the fields, counter and footer per design decision 6; verify RTL tests for validation, the counter at 4501, success (dialog closes, toast "Note created.") and a server field error

## 4. Note sheet

- [ ] 4.1 Build `NoteSheet` with the title from the list as `placeholderData`, a content skeleton until the note loads, the form reset on server change, and "Save changes" disabled until the note loads and the form is dirty; verify in the browser that the title shows at once and saving shows "Note saved."
- [ ] 4.2 Add the discard guard for Escape, close button, outside click and Back per design decision 4; verify RTL tests for "Keep editing" and "Discard"
- [ ] 4.3 Add "Delete note" with `can()`, the confirm dialog and the close-then-toast flow; verify RTL tests for member (no button) and admin (deleted, toast)
- [ ] 4.4 Handle 404 on the detail query (close, toast "This note does not exist or was deleted."); verify an MSW test

## 5. Verification

- [ ] 5.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 5.2 Against the local API with seed data: as `alice` (owner) create 25 notes, page through, open one by URL in a new tab, edit and save, try to close with unsaved changes, delete one; as a member, check that "Delete note" is hidden and editing works
- [ ] 5.3 Check loading, empty, error and not found states; check keyboard use of rows, the dialog and the sheet (focus returns to the row); check reduced motion on the sheet
- [ ] 5.4 Run the design QA checklist (`docs/design-system.md` section 15) in light and dark themes; attach before and after screenshots to the PR
