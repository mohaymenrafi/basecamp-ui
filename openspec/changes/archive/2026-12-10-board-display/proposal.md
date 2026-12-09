# Proposal

## Why

The board is the core screen of Project Camp: members see the state of all work at a glance (UC-03). It is also the most performance-sensitive route (≤ 230 KB JS, LCP ≤ 2.5 s, INP ≤ 200 ms with 100 cards), so its data loading and render structure must be right from the first version.

## What Changes

- Add `features/board` and `features/tasks` data: `["projects", id, "tasks", "board"]` (`GET .../tasks?limit=100&sort=-updatedAt`, as `Page<TaskListItem>`; the API default sort is `-createdAt`, so `sort` must be sent), and `features/members` read: `["projects", id, "members"]`.
- Add `/projects/[projectId]/board`: the project, tasks and members queries start in parallel. `/projects/[projectId]` redirects to the board.
- Render 4 columns (Backlog, To do, In progress, Done) with counts. Tasks are sorted by `updatedAt`, newest first.
- Add `TaskCard` (`React.memo`): title (2 lines), the `assignedTo` avatar (`avatar.url`, else initials) or a dashed circle when `assignedTo` is null. The whole card opens the drawer through `?task=<id>`.
- Show the notice for more than 100 tasks in the same render as the data.
- Add the states: 4 × 3 skeleton cards, the empty project text in Backlog, and the not found state "This project does not exist or you do not have access." for both 403 and 404 on the project (PRD 12.1 rule 5; a non-member now gets 404, BE-26 done; the 403 mapping stays as a defense).
- Add the page header: project name and "New task" (the action is wired in `task-drawer-create-delete`). Document title "Board · <Project> · Project Camp".

PRD IDs covered: FR-BOARD-01, FR-BOARD-02, FR-BOARD-09, 11.8 (layout, card, states), 9.1 (`/projects/:projectId` redirect), 14.2 (board, members keys), PERF-13, PERF-18, PERF-20, PERF-30, PERF-31, PERF-34, D-03.

Deferred: filters (`board-filters`), drag and quick add (`board-drag-quick-add`), subtask progress (`subtasks`), card "more" menu (`board-card-actions`), changed highlight (`board-live-feedback`).

Backend dependencies: BE-02 (project read for members), BE-04 (populated members), BE-05 (populated `assignedTo`), BE-07 (pagination and sort). All done at backend commit `ef713d7`, so no interim adapter is needed.

Changes that must be applied before this one: `projects-list-create`.

## Capabilities

### New Capabilities
- `board-view`: The Kanban board of a project: columns, card content, order, the 100-task window, and loading, empty, forbidden and not-found states.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/features/board/**` (Board, Column, TaskCard, skeletons), `src/features/tasks/{api,queries}.ts`, `src/features/members/{api,queries}.ts`, `src/app/(app)/projects/[projectId]/{page,board/page}.tsx`.
- Replaces the placeholder board page from `projects-list-create`.
