# Design

## Context

`TaskDrawer` (from `task-drawer-edit`) is URL-driven. `useCreateTask` and the cache helpers come from `board-drag-quick-add`. `ConfirmDialog` and `can()` come from `setup-shared-ui`.

## Goals / Non-Goals

**Goals:**
- Create mode uses the same panel and layout as view mode, so it feels like one tool.

**Non-Goals:**
- Bulk delete (P2).

## Decisions

### 1. `?task=new` for create mode
Create mode is the reserved value `new` of the existing `task` param. The back button then closes it, and the drawer component branches once: `task === "new" ? <TaskCreateForm/> : <TaskView/>`. Alternative: local state. Rejected, because Back would not close it and the drawer would need two open-state sources. A task id is never `"new"`, since Mongo ObjectIds are hex.

### 2. Create form
React Hook Form with the Zod schema from `features/tasks/schemas.ts` (title 1–250 trimmed, status enum, `assignedTo` member id or null, description ≤ 5000). It reuses the field visuals from view mode, but as controlled form fields with no autosave. Submit uses `useCreateTask` (not the quick-add temp-card path, because the drawer shows the spinner). On success: insert into the board cache with `subtaskCount: { total: 0, done: 0 }` (the create response has none), invalidate the list queries, `setTask(created.id)` with `history: "replace"`.

### 3. Delete
`DeleteTaskButton` renders only if `can(role, "task.delete")`. `useDeleteTask`: on success, `removeTask` from the board and detail caches, invalidate list queries, `setTask(null)`, toast. It is not optimistic (PRD 14.3). Errors use the global handler (a 403 shows the permission copy and refreshes the role).

### 4. Visual design (`docs/design-system.md` sections 10 and 11)
- **Create mode looks like view mode.** The header shows the close button and "New task" in `heading`. The title field is the same component and size as in view mode (`title` role), focused, with the placeholder "Task title". Status, Assignee and Description use the same property rows and textarea as view mode, so creating and editing feel like one tool.
- **Footer.** A sticky footer on `raised` with a 1 px `line` top border and 16 px padding: "Cancel" (ghost) and "Create task" (primary, keeps its width while loading), right-aligned.
- **Delete.** "Delete task" sits in the view-mode footer as a `sm` `danger-ghost` button with a 16 px `Trash2` icon, right-aligned. It is visible but not loud. Red appears at full strength only in the confirm dialog.

## Risks / Trade-offs

- [A user bookmarks `?task=new`] → It simply opens create mode. That is harmless.
