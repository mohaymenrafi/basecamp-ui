# Design

## Context

PRD 14.2 key: `["projects", id, "tasks", "list", { status, assignee, sort, page }]`, holding `Page<TaskListItem>`. The API returns `{ tasks, pagination }` with `total`, `totalPages`, `hasNextPage` and `hasPrevPage`. `TaskDrawer` is URL-driven and reusable. The board cache helpers exist.

## Goals / Non-Goals

**Goals:**
- A familiar, readable table with honest pagination.

**Non-Goals:**
- Bulk delete (P2). Stacked mobile rows (`responsive-layout`).

## Decisions

### 1. Search params
`list-search-params.ts`: `status` (`parseAsStringLiteral` of the 4 statuses, or null), `assignee` (`"me"`, `"unassigned"`, or a 24-character hex id, or null), `sort` (`parseAsStringLiteral` of the 4 sort values, default `-updatedAt`), `page` (int ≥ 1, default 1), `task`. nuqs literal parsers return the default for an invalid value, which covers FR-LIST-05. A filter or sort setter writes `{ value, page: null }` in one nuqs update, so that the reset is atomic (FR-LIST-01). Map `"me"` to `me.id` and keep `"unassigned"` as is when building `assignedTo`.

### 2. Query
`useQuery({ queryKey, queryFn, placeholderData: keepPreviousData })`. When `pagination.totalPages < page` and `totalPages >= 1`, `setPage(totalPages)` with `history: "replace"` (FR-LIST-03). The buttons use `hasPrevPage` and `hasNextPage` from the API. While `isPlaceholderData`, the table dims to 0.7 and the pagination buttons are disabled. The pagination component takes a `Pagination` object, so `project-notes` reuses it.

### 3. Keeping lists in sync
Extend `patchTaskInCaches` and `removeTask` with `qc.setQueriesData({ queryKey: ["projects", id, "tasks", "list"] }, updater)` to patch any cached page. Creates still invalidate list queries (row placement depends on the server). Status changes that move a row out of a filtered page invalidate that page after success.

### 4. Visual design (`docs/design-system.md` sections 7.3, 9.2, 10 and 11)
- **Table.** The same table style as the members table: `surface`, 1 px `line` border, `rounded-lg`, max width 1200 px, a 36 px `caption` header in `ink-muted`, and 48 px rows with `line` dividers. Row hover uses `fill-hover`. Rows are focusable links (Enter opens the drawer) with an inset focus ring (`outline-offset: -2px`).
- **Cells.** Title: `body`, one line, truncated. Status: a badge with the status blaze and name. Assignee: the 24 px `UserAvatar` and the username, or the dashed circle and "Unassigned" in `ink-muted`. Subtasks: "2/5" in `small`, `tabular-nums`, `ink-muted`, empty when the total is 0. Updated: the relative time in `small`, `ink-muted`.
- **Sort select.** An `md` select after the filters, labeled "Sort: Last updated" and so on, the same style as the filter selects.
- **View switch.** The design system segmented control: a `lane` track with 2 px padding and `rounded-lg`; two 28 px segments ("Board", "List") in `small`, `rounded-md`; the active segment on `surface` with a 1 px `line` ring and `ink` text. It switches instantly, with no sliding indicator (a frequent action).
- **Pagination.** Right-aligned under the table: a "Previous" and a "Next" `md` outline button around "Page 2 of 7" in `small`, `ink-muted`, `tabular-nums`. While `isPlaceholderData`, the table dims to 0.7 with no transition, and both buttons are disabled.
- **Loading.** 8 skeleton rows at the 48 px row height.

## Risks / Trade-offs

- [The sort select adds one more control to the filter row] → It sits at the end of the row and wraps under the filters on narrow screens (`responsive-layout`).
