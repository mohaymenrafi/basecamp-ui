# Proposal

## Why

The board shows only the 100 most recently updated tasks (D-03). The list view shows all tasks with server-side filters and pagination, and it proves that pagination works end to end. It is also where the board notice for more than 100 tasks sends users.

## What Changes

- Add `/projects/[projectId]/tasks`: a table with Title, Status (badge), Assignee, Subtasks ("2/5", empty if 0) and Updated. Selecting a row opens the same task drawer through `?task=<id>`.
- Add the controls: a status filter (All or one status, `status`), an assignee filter (All, Me, Unassigned, or a member, `assignee`, sent as `assignedTo`), a sort select (Last updated, Newest, Oldest, Title A to Z, `sort`), and pagination ("Previous", "Page X of Y", "Next", `page`, from `pagination.totalPages`, `hasPrevPage` and `hasNextPage`). Filter and sort changes reset `page` to 1. A page beyond the last goes to the last page. Invalid param values fall back to the default and never reach the API.
- Keep the old rows visible while the next page loads (`placeholderData: keepPreviousData`).
- Add the Board/List switch to the page header of both views, and the "List" link to the sidebar project links.
- Make drawer updates and deletes keep list pages in sync.

PRD IDs covered: FR-LIST-01 to FR-LIST-03, FR-LIST-05, 11.9, 9.1 (`/tasks` route), 10.1 (Board|List switch, List link), 14.2 (list key).

Backend dependencies: BE-05, BE-07 (pagination, `status`, `assignedTo` including `unassigned`, `sort`). Both done at backend commit `ef713d7`.

Changes that must be applied before this one: `task-drawer-create-delete`. P0 must be deployed.

## Capabilities

### New Capabilities
- `task-list-view`: A paginated, server-filtered table of all tasks in a project, with the same task drawer as the board.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/app/(app)/projects/[projectId]/tasks/page.tsx`, `src/features/tasks/components/{task-list-page,task-table,list-filters,pagination,view-switch}.tsx`, `src/features/tasks/list-search-params.ts`.
- `features/tasks/cache.ts` gains list-page patching. The sidebar gains the List link. The board header gains the view switch.
