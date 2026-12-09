# Proposal

## Why

Teams need one place for decisions, links and meeting notes that belong to a project but not to a single task (UC-11). The backend already has the notes endpoints, so PRD v1.4.0 moved notes from "parked" into P1 scope (D-17).

## What Changes

- Add `/projects/[projectId]/notes`: a paginated list of note rows (title, creator, "Updated <relative time>"; the list API sends `NoteListItem` without `content`, so there is no preview, PRD 1.4.4), newest first, 20 per page, with the shared `Pagination` from `task-list-view`.
- Add "New note": a dialog with Title and Content and the button "Create note".
- Add the note sheet, opened by the `note` search param: it shows and edits the title and content ("Save changes", disabled until a field changes), with a discard confirm for unsaved changes.
- Add "Delete note" in the sheet for owners and admins only (`note.delete`), with a confirm dialog.
- Add `note.view`, `note.create`, `note.update` and `note.delete` to the permission matrix in `src/lib/permissions.ts`.
- Add "Notes" to the sidebar project links.
- Render note content as plain text with line breaks. No HTML or Markdown.

PRD IDs covered: UC-11, FR-NOTE-01 to FR-NOTE-08, 11.17, 12.2 and 12.3 (note rows), 14.2 (notes keys), 14.3 (note mutations), 16.2 (note fields), 9.1 (`/notes` route), FR-SHELL-02 (Notes link).

Deferred: FR-NOTE-09 bulk delete (P2). Note real-time events and note search are parked (PRD 24.1).

Backend dependencies: none open. The notes endpoints (`listNotes`, `createNote`, `getNote`, `updateNote`, `deleteNote`) exist at backend commit `ef713d7`. BE-26 (done: a non-member gets 404; a 403 on the project still shows not found).

Changes that must be applied before this one: `task-list-view` (shared `Pagination` and `Page<T>` list pattern), `setup-shared-ui`, `app-shell`.

## Capabilities

### New Capabilities
- `project-notes`: Listing, reading, creating, editing and deleting a project's shared plain-text notes, with pagination and a shareable note URL.

### Modified Capabilities
<!-- none: openspec/specs has no applied capabilities yet -->

## Impact

- New files: `src/app/(app)/projects/[projectId]/notes/page.tsx`, `src/features/notes/{api,queries,mutations,schemas,search-params}.ts`, `src/features/notes/components/{notes-page,note-list,note-row,new-note-dialog,note-sheet}.tsx`.
- `src/lib/permissions.ts` gains the 4 note actions (+ tests). The sidebar project links gain "Notes".
- No new dependencies.
