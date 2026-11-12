# Proposal

## Why

Quick add covers only the title. Members also need to create a task with status, assignee and description in one go ("New task", FR-TASK-07), and owners and admins need to delete tasks (FR-TASK-06). Both reuse the drawer, so users learn one panel for both reading and writing tasks.

## What Changes

- "New task" in the board header opens the drawer in create mode (`?task=new`): Title (required), Status (default Backlog), Assignee, Description, and a "Create task" button.
- After a successful create, the drawer switches to the new task (`?task=<id>`), and the card appears on the board.
- Add "Delete task" in the drawer footer, shown only if `can(role, "task.delete")`. It opens a confirm dialog. After delete, the drawer closes, the task leaves the caches, and the toast "Task deleted." shows.
- Add `useDeleteTask`.

PRD IDs covered: FR-TASK-06, FR-TASK-07, 14.3 (create task, delete task), 12.2 (`task.delete`), E2E-05 behavior (a member does not see "Delete task").

Backend dependencies: BE-05, BE-16, BE-17. All done at backend commit `ef713d7`. A non-member `assignedTo` returns 400 with a form error, not a field error.

Changes that must be applied before this one: `task-drawer-edit`.

## Capabilities

### New Capabilities
- `task-create`: Creating a task with all its fields from the drawer.
- `task-delete`: Deleting a task with confirmation, for the roles that may do it.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/features/tasks/components/{task-create-form,delete-task-button}.tsx`, `src/features/tasks/schemas.ts`.
- `features/tasks/mutations.ts` gains `useDeleteTask`. `TaskDrawer` handles the `new` value of `task`.
