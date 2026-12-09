# Spec Delta

## Purpose

Defines the notes page of a Project Camp project: a paginated list of shared plain-text notes, a dialog to create one, and a sheet to read, edit and delete one from a shareable URL.

## ADDED Requirements

### Requirement: Notes list
`/projects/:projectId/notes` SHALL request `GET /projects/:projectId/notes?page=<page>&limit=20` and show one row per note, newest `createdAt` first (the API order). Each row SHALL show the title (1 line, truncated) and "<createdBy.username> · Updated <relative time>". The list response has no `content` (`NoteListItem`), so a row SHALL NOT show a preview. Selecting a row SHALL add `note=<id>` to the URL. The page header SHALL show "Notes" and a "New note" button. The document title SHALL be "Notes · <Project> · Project Camp".

#### Scenario: Open a note from the list
- **WHEN** the user selects the row of note `n1`
- **THEN** the URL gets `note=n1` and the note sheet opens

### Requirement: Notes pagination
The page SHALL show "Previous", "Page X of Y" and "Next" with the page in the `page` search param, using `pagination.totalPages` (1 when it is 0), `hasPrevPage` and `hasNextPage`. While the next page loads, the old rows SHALL stay visible. If `page` is larger than `totalPages` and `totalPages` is not 0, the app SHALL go to the last page. An invalid `page` value SHALL fall back to 1.

#### Scenario: Next page
- **WHEN** the user selects "Next" on page 1 of 2
- **THEN** the page 1 rows stay visible until page 2 arrives, then "Page 2 of 2" shows and "Next" is disabled

#### Scenario: Page out of range
- **WHEN** the user opens `?page=9` and there are 2 pages
- **THEN** the URL changes to `page=2`

### Requirement: Create a note
"New note" SHALL open a dialog titled "New note" with the fields Title (1 to 250 characters, trimmed) and Content (1 to 5000 characters, trimmed; a counter shows after 4500), and the buttons "Cancel" and "Create note". On 201 the dialog SHALL close, the notes list SHALL refetch, and the toast "Note created." SHALL show. Server field errors SHALL show on their fields.

#### Scenario: Create
- **WHEN** a member creates a note "Release checklist" with some content
- **THEN** the dialog closes, "Note created." shows, and the note is the first row on page 1

#### Scenario: Empty content
- **WHEN** the user submits with an empty Content field
- **THEN** the Content field shows an error and no request is sent

### Requirement: Read and edit a note
The note sheet SHALL open when the `note` search param is set. It SHALL load `GET /projects/:projectId/notes/:noteId` and show editable Title and Content fields, "Created by <createdBy.username>, <relative time>" and "Updated <relative time>". Every member SHALL be able to edit (`note.update`). "Save changes" SHALL be disabled until a field differs from the loaded note. On 200 it SHALL show the toast "Note saved." and update the note in the list. Closing the sheet SHALL remove `note` from the URL.

#### Scenario: Member edits a note
- **WHEN** a member changes the content and selects "Save changes"
- **THEN** `PATCH .../notes/:noteId` is sent with only the changed fields, and "Note saved." shows

#### Scenario: No change
- **WHEN** the sheet opens and the user changes nothing
- **THEN** "Save changes" is disabled

### Requirement: Plain-text content
Note content SHALL render as plain text that keeps line breaks. It SHALL NOT render HTML or Markdown.

#### Scenario: HTML in content
- **WHEN** a note's content is `<b>hi</b>`
- **THEN** the row and the sheet show the literal text `<b>hi</b>`

### Requirement: Unsaved changes guard
If the user closes the sheet (Escape, the close button, a click outside, or Back) with unsaved changes, the app SHALL show a confirm dialog "Discard your changes?" with "Keep editing" and "Discard".

#### Scenario: Close with unsaved changes
- **WHEN** the user edits the title and presses Escape
- **THEN** "Discard your changes?" shows, and "Keep editing" keeps the sheet open with the edit

### Requirement: Delete a note
"Delete note" SHALL show in the sheet only if `can(role, "note.delete")` (owner and admin). It SHALL open a confirm dialog "Delete <title>? You cannot undo this." After a successful delete, the sheet SHALL close, the notes list SHALL refetch, and the toast "Note deleted." SHALL show.

#### Scenario: Member cannot delete
- **WHEN** a user with role member opens a note
- **THEN** the sheet shows no "Delete note" button

#### Scenario: Admin deletes
- **WHEN** an admin confirms "Delete note"
- **THEN** the sheet closes, the row leaves the list, and "Note deleted." shows

### Requirement: Missing note
If the note request returns 404, the sheet SHALL close and the toast "This note does not exist or was deleted." SHALL show.

#### Scenario: Deleted note link
- **WHEN** the user opens `?note=<id>` for a deleted note
- **THEN** the sheet closes and the toast shows

### Requirement: Notes states
While the first page loads, the page SHALL show 4 skeleton rows. With no notes, it SHALL show the title "No notes yet", the text "Write down decisions, links, and meeting notes for your team." and a "New note" button. On error it SHALL show the standard error state with "Retry". A 403 or 404 on the project SHALL show the not found state "This project does not exist or you do not have access."

#### Scenario: Empty project
- **WHEN** a project has no notes
- **THEN** the empty state shows with "New note"

### Requirement: Notes in navigation and permissions
The sidebar project links SHALL include "Notes", linking to `/projects/:projectId/notes`. The permission helper SHALL support `note.view`, `note.create` and `note.update` for owner, admin and member, and `note.delete` for owner and admin only.

#### Scenario: Permission matrix
- **WHEN** `can("member", "note.delete")` and `can("admin", "note.delete")` are called
- **THEN** they return false and true
