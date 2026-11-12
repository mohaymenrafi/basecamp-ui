# Proposal

## Why

Cards show only a title and an assignee. The drawer is where members read and change a task: title, status, assignee and description. It opens from a link, so a task can be shared (`?task=<id>`). Opening the drawer is one of the three risky interactions for INP, so it must open instantly from cached data.

## What Changes

- Add `TaskDrawer`, a right-side panel driven by the `task` search param. It is mounted by the board, and the list view reuses it later.
- Show the task from the board cache at once, then refresh it with `GET /projects/:projectId/tasks/:taskId`.
- Add title click-to-edit (Enter or blur saves, Escape cancels, PATCH `title` only, optimistic).
- Add Status and Assignee selects that save at once with an optimistic update. The assignee options are project members plus "Unassigned" (`assignedTo: null`).
- Add "Created by <name>, <relative time>" and "Updated <relative time>".
- Add a plain-text description textarea with auto height. It saves on blur and 1 second after typing stops, shows "Saving…" then "Saved", or "Not saved. Retry" on failure, and shows a counter after 4500 characters (max 5000).
- Close on Escape, the close button and a click outside. Closing removes `task` from the URL and returns focus to the opener.
- On 404: close the drawer and show "This task does not exist or was deleted."

PRD IDs covered: FR-TASK-01 to FR-TASK-05, FR-TASK-08, FR-TASK-09, 11.10 (layout, field limits), 14.2 (detail key), 14.3 (update task, update description), NFR-08, NFR-09, NFR-13, PERF-33.

Deferred: create mode and delete (`task-drawer-create-delete`), the copy-link button (`board-card-actions`), the conflict notice (`board-live-feedback`), lazy loading (`board-performance-p1`), subtasks (`subtasks`).

Backend dependencies: BE-05, BE-16, BE-17 (unassign with `null`). All done at backend commit `ef713d7`. `GET /tasks/:taskId` returns `TaskDetail` with `subtasks` and `subtaskCount` (D-19).

Changes that must be applied before this one: `board-display`, `board-drag-quick-add` (for `useUpdateTask` and the cache helpers).

## Capabilities

### New Capabilities
- `task-drawer`: Viewing and editing one task in a side panel opened from a shareable URL: title, status, assignee and description, with save feedback and safe closing.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/features/tasks/components/{task-drawer,task-title-field,task-status-select,task-assignee-select,task-description-field,task-meta}.tsx`, `src/features/tasks/use-autosave.ts`.
- `features/tasks/queries.ts` gains `taskDetailOptions` with `initialData` from the board cache.
