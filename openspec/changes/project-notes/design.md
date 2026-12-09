# Design

## Context

PRD 11.17 specifies the screen. The API (backend `8883c25`) returns `{ notes: NoteListItem[], pagination }` (no `content`; the sheet loads the full note with `GET .../notes/:noteId`) from `GET .../notes`, newest `createdAt` first, with only `page` and `limit` (no sort, filter or search). `Note.createdBy` is a populated `UserSummary`. `task-list-view` provides the reusable `Pagination` component and the `keepPreviousData` list pattern. `setup-api-client` provides `toPage` and `Page<T>`. `setup-shared-ui` provides `QueryBoundary`, `ConfirmDialog`, `EmptyState` and `can()`. `task-drawer-edit` provides the Sheet panel style and the nuqs-driven open pattern.

## Goals / Non-Goals

**Goals:**
- A calm, readable list that feels like the task list view, so users learn nothing new.
- Edits that never lose text by accident.

**Non-Goals:**
- Autosave. Notes are longer, deliberate writing, so an explicit "Save changes" fits better than the task description's autosave, and it avoids a save on every pause.
- Real-time note events, search, sort, Markdown (parked, PRD 24.1). Bulk delete (P2).

## Decisions

### 1. Data and keys
`features/notes/queries.ts`: `noteKeys.list(projectId, { page })` = `["projects", id, "notes", "list", { page }]` → `Page<Note>` through `toPage(data, "notes")`, with `placeholderData: keepPreviousData`; `noteKeys.detail(projectId, noteId)` = `["projects", id, "notes", noteId]` → `Note`. Both sit under `["projects", id]`, so a reconnect invalidation covers them (PRD 14.2).

The list has no `content`, so it cannot seed the detail query. `noteDetailOptions` uses `placeholderData` with the title and meta from any cached list page that holds the note (`queryClient.getQueriesData`). The sheet shows the title at once and a content skeleton until `GET .../notes/:noteId` returns. The form stays read-only and "Save changes" stays disabled until the full note loads.

### 2. Mutations (PRD 14.3: none optimistic)
- `useCreateNote`: on success, invalidate `["projects", id, "notes", "list"]`, toast. `meta.handlesErrors` with `applyServerErrors`.
- `useUpdateNote`: sends only the changed fields (the body is strict, and an empty body returns 422). On success, `setQueryData` on the detail key and patch the note in cached list pages with `setQueriesData`, then invalidate the list (the order does not change, but `updatedAt` does).
- `useDeleteNote`: on success, `removeQueries` on the detail key, invalidate the list, close the sheet, toast. A 403 goes through the global handler (role refresh, PRD 12.1 rule 4).

### 3. URL state
`features/notes/search-params.ts`: `page` (int ≥ 1, default 1) and `note` (24-character hex id or null). Opening a note uses `history: "push"`, so Back closes the sheet, the same as the task drawer. Out-of-range `page` clamps with `history: "replace"` (FR-LIST-03 behavior).

### 4. Sheet form and the discard guard
React Hook Form with the Zod schema from `features/notes/schemas.ts` (title 1–250 trimmed, content 1–5000 trimmed), reset to the loaded note whenever the server version changes and the form is not dirty. `formState.isDirty` drives both "Save changes" and the guard. The Sheet's `onOpenChange(false)` checks `isDirty`: if dirty, it opens the `ConfirmDialog` ("Discard your changes?", "Keep editing", "Discard") instead of closing. Back with a dirty form: the `note` param is already gone, so the sheet re-sets it and shows the same confirm. Escape inside a field does not stop propagation here, because there is no inline edit mode to cancel.

### 5. Plain text
Rows and the sheet render `content` as a text node with `white-space: pre-wrap` and `overflow-wrap: anywhere`. React escapes it, so no HTML runs (FR-NOTE-05). Rows show no preview, because the list has no `content`.

### 6. Visual design (`docs/design-system.md` sections 7.3, 9.2, 10 and 11)
- **List.** Same container as the task table: `surface`, 1 px `line` border, `rounded-lg`, max width 1200 px. Rows are focusable links (Enter opens the sheet), 12 px × 16 px padding, `line` dividers, `fill-hover` on hover, inset focus ring. Title in `body` 600, `ink`; meta line in `small`, `ink-muted` with a 20 px `UserAvatar` before the username. Only weights 400 and 600 are used.
- **Loading.** 4 skeleton rows at the real row height, so nothing moves when data arrives (PERF-30).
- **Empty.** The shared `EmptyState` with the `NotebookPen` icon, the PRD copy and a `md` primary "New note" button.
- **Dialog.** The design system dialog at 560 px (wider than the 440 px project dialog, because content is long text). Title "New note". Content is a textarea with 8 rows that grows with the text (`field-sizing: content`, as in the task description). The counter shows after 4500 in `caption` `tabular-nums` and turns `danger` at 5000. Footer: "Cancel" (ghost), "Create note" (primary, keeps its width while loading).
- **Sheet.** The task drawer panel (480 px, `raised`, `line` left border, `shadow-overlay`, `scrim-soft`, same open and close motion and reduced-motion fade). Title field in `heading`, borderless at rest with `fill-hover` on hover, so the note reads like a document first. Content textarea as in the dialog. Meta rows in `small`, `ink-muted`. Footer: "Delete note" (ghost, `danger` text) on the left when allowed, "Save changes" (primary, `md`) on the right.
- **Header.** `PageHeader` with "Notes" and a `md` primary "New note" button with a `Plus` icon. No view switch: notes have one view.

Skills: vercel-composition-patterns (`NoteSheet` as a compound with `Header`, `Fields`, `Footer` parts; no boolean props for "can delete", the footer reads `can()` itself), vercel-react-best-practices (`keepPreviousData`, no waterfall: the page fires the project and notes queries together), web-design-guidelines (focus return to the row that opened the sheet, labels above fields), emil-design-eng (reuse the drawer motion; no new animation).

## Risks / Trade-offs

- [Two members edit the same note; the last save wins] → No real-time events for notes in v1 (PRD 24.1). When the sheet refetches on focus and the form is dirty, the form keeps the local text. Acceptable for v1.
- [The API cannot search or sort notes] → The list is newest first only. Search and sort are parked until the backend adds query params.
- [Rows show no content] → The list API leaves `content` out to keep pages small (PRD 1.4.4). Title and meta keep every row the same height.
