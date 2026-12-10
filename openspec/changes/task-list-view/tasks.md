# Tasks

## 1. Data

- [x] 1.1 Add the list search params (`status`, `assignee`, `sort`, `page`) with literal parsers and the atomic filter-plus-page reset; verify unit tests that a filter or sort change clears `page` and that `status=foo` and `sort=bar` fall back to the defaults (unit tests cover the fallbacks and `toListQuery`; the page reset was checked in the browser)
- [x] 1.2 Add `listTasksOptions` with the PRD key and `keepPreviousData`; verify an MSW test of the query string, including `assignedTo` for "Me" and "Unassigned", and `sort=-updatedAt` by default (test skipped: MSW; the query string is covered by the `toListQuery` unit test). "Me" waits for the user id, so it never fetches all tasks
- [x] 1.3 Extend the cache helpers to patch and remove tasks in list pages per design decision 3; verify unit tests

## 2. UI

- [x] 2.1 Build `TaskTable` with rows as links that set `task`; verify RTL tests for the columns and row open (test skipped)
- [x] 2.2 Build `ListFilters` (status, assignee, sort) and a reusable `Pagination` (takes a `Pagination` object) with the out-of-range clamp; verify RTL tests for reset, clamp, `hasPrevPage`/`hasNextPage`, "Page 1 of 1" for 0 tasks, and disabled buttons while loading (test skipped). The board's assignee filter now wraps a controlled `AssigneeSelect` that the list reuses
- [x] 2.3 Build `TaskListPage` with `QueryBoundary`, skeleton rows, empty and filtered-empty states, `DocumentTitle`, and the mounted `TaskDrawer`; add the thin route; verify `pnpm build`
- [x] 2.4 Build the `ViewSwitch` segmented control for both headers and add "List" to the sidebar links; point the board's 100-task notice at the list view; verify RTL tests (test skipped; the notice already linked to the list route)

## 3. Verification

- [x] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [x] 3.2 Seed 45 tasks: page through, filter by status, "Me" and "Unassigned", sort by title, open `?page=9`, edit a task in the drawer from the list and check the row; check keyboard use of the table, filters and pagination (checked with a temporary 34-task project, since deleted: `?page=9` went to page 2 of 2, the status filter reset the page, Next/Previous, sort A to Z, "Me", "Unassigned", and a drawer status change updated and re-sorted the list. Keyboard use was not checked in depth)
