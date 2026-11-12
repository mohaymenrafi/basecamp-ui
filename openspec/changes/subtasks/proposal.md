# Proposal

## Why

Tasks often hide several steps. A checklist inside the task lets a member track them (UC-05). The progress on the card ("2/5") shows the state of the work without opening each task.

## What Changes

- Add `features/subtasks`: `api.ts` and `mutations.ts` (create, update, delete, all optimistic). There is no subtask query: the list comes from `TaskDetail.subtasks` in the task detail cache (D-19).
- Add the "Subtasks done/total" section to the drawer: a checklist sorted by `createdAt` (oldest first), checkbox toggle, click-to-edit title, "+ Add subtask" inline input that stays open, and a delete button on hover and focus with an "Undo" toast for 5 seconds.
- Keep `subtaskCount` on the task in sync in the board and detail caches.
- Show the card progress "2/5" with a small bar on board cards, from `subtaskCount`. It is hidden when the total is 0.

PRD IDs covered: UC-05, FR-SUB-01 to FR-SUB-06, 11.8 (card progress), 14.2 (subtasks key), 14.3 (subtask mutations), 16.2 (subtask title), 17.4 (Undo toast duration).

Backend dependencies: BE-06 (`subtaskCount` in the list and detail, `subtasks` in the detail). Done at backend commit `ef713d7`. Components must not read `Subtask.createdBy`, which has two shapes (BE-27).

Changes that must be applied before this one: `task-drawer-edit`. P0 must be deployed.

## Capabilities

### New Capabilities
- `subtasks`: The checklist inside a task (add, rename, complete, delete with undo) and the progress shown on board cards.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/features/subtasks/**`, `src/features/board/components/subtask-progress.tsx`.
- `TaskDrawer` gains a `<TaskDrawer.Subtasks/>` part. `TaskCard` renders `SubtaskProgress`.
