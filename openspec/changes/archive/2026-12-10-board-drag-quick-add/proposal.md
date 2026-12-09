# Proposal

## Why

Moving a card between columns is the main action on a Kanban board (UC-03), and the real-time demo (UC-04, E2E-04) starts with it. Quick add lets a member capture several tasks in a row without opening a form. Both must feel instant, so they use optimistic updates with a clean revert.

## What Changes

- Add drag and drop with dnd-kit: pointer, touch and keyboard sensors, and a `DragOverlay` so that the original card stays in place during the drag.
- A drop on another column sends `PATCH /projects/:projectId/tasks/:taskId` with the new `status` as an optimistic update. On failure the card goes back to its column and the toast "The task did not move. Try again." shows. A drop in the same column sends nothing.
- Add `useUpdateTask`, the shared optimistic task mutation (board and detail caches) that the drawer reuses later.
- Add "+ Add task" at the bottom of each column. It opens an inline title input: Enter creates a task with that column's status, Escape cancels, and the input stays open for the next task. A pending card shows at 60 % opacity until the server responds.
- Add screen-reader announcements for drag start, move and drop.

PRD IDs covered: UC-03, FR-BOARD-03, FR-BOARD-04, FR-BOARD-05, FR-BOARD-06, FR-BOARD-10 (keyboard sensor comes at no extra cost), 14.3 (create task, update task), the optimistic update recipe, PERF-24, PERF-25, NFR-07 (board drag by keyboard), NFR-11 (drag animation off with reduced motion), E2E-02 behavior.

Backend dependencies: BE-05, BE-07, BE-16 (assignee must be a member). All done at backend commit `ef713d7`.

Changes that must be applied before this one: `board-display`, `board-filters`.

## Capabilities

### New Capabilities
- `board-drag-drop`: Changing a task's status by dragging its card with a pointer, touch or the keyboard, with instant feedback and a safe revert.
- `task-quick-add`: Creating tasks inline at the bottom of a column, one after another.

### Modified Capabilities
<!-- none -->

## Impact

- New dependencies: `@dnd-kit/core` (and `@dnd-kit/utilities` if needed). They load only on the board route (PERF-40).
- New files: `src/features/board/components/{board-dnd,draggable-card,droppable-column,quick-add}.tsx`, `src/features/tasks/mutations.ts`, `src/features/tasks/cache.ts` (cache helpers).
