# Spec Delta

## Purpose

Defines the list view of a Project Camp project: a paginated, server-filtered table of all tasks that opens the same task drawer as the board.

## ADDED Requirements

### Requirement: Task table
`/projects/:projectId/tasks` SHALL show a table with the columns Title, Status (badge), Assignee, Subtasks ("<done>/<total>", empty when the total is 0) and Updated, loaded 20 tasks per page. Selecting a row SHALL open the task drawer through `task=<id>`.

#### Scenario: Open from a row
- **WHEN** the user selects the row of task `xyz`
- **THEN** the URL gets `task=xyz` and the drawer opens

### Requirement: Server filters
The page SHALL offer a status filter (All or one status) in the `status` search param and an assignee filter (All, Me, Unassigned, or a member) in the `assignee` search param. Filters SHALL run on the server. "Me" SHALL send `assignedTo=<current user id>`, "Unassigned" SHALL send `assignedTo=unassigned`, and "All" SHALL send no `assignedTo`. Changing a filter SHALL reset `page` to 1.

#### Scenario: Filter by status
- **WHEN** the user on page 3 selects status "Done"
- **THEN** the request uses `status=done&page=1` and the URL shows `page=1`

#### Scenario: My tasks
- **WHEN** the user selects "Me"
- **THEN** the request uses `assignedTo=<current user id>`

#### Scenario: Unassigned tasks
- **WHEN** the user selects "Unassigned"
- **THEN** the request uses `assignedTo=unassigned` and the URL shows `assignee=unassigned`

### Requirement: Sort
The page SHALL offer a sort select in the `sort` search param with these options and API values: Last updated (default, `-updatedAt`), Newest (`-createdAt`), Oldest (`createdAt`), Title A to Z (`title`). The request SHALL always send `sort`, because the API default is `-createdAt`. Changing the sort SHALL reset `page` to 1.

#### Scenario: Sort by title
- **WHEN** the user on page 2 selects "Title A to Z"
- **THEN** the request uses `sort=title&page=1`

### Requirement: Invalid search params
An invalid value in `status`, `assignee`, `sort` or `page` SHALL fall back to its default. It SHALL NOT be sent to the API, which returns 422 for invalid query values.

#### Scenario: Bad status
- **WHEN** the user opens `?status=foo`
- **THEN** the table shows all statuses and the request has no `status`

### Requirement: Pagination
The page SHALL show "Previous", "Page X of Y" and "Next" with the page in the `page` search param. Y SHALL be `pagination.totalPages`, or 1 when it is 0. "Previous" SHALL be disabled when `hasPrevPage` is false, and "Next" when `hasNextPage` is false. While the next page loads, the old rows SHALL stay visible. If `page` is larger than `totalPages` and `totalPages` is not 0, the app SHALL go to the last page.

#### Scenario: Next page
- **WHEN** the user selects "Next" on page 1 of 3
- **THEN** the page 1 rows stay visible until page 2 arrives, then the table shows page 2 and "Page 2 of 3"

#### Scenario: Page out of range
- **WHEN** the user opens `?page=9` and there are 3 pages
- **THEN** the URL changes to `page=3` and page 3 shows

### Requirement: View switch
The board and the list view SHALL both show a Board/List switch in the page header. The sidebar project links SHALL include "List". The document title SHALL be "List · <Project> · Project Camp".

#### Scenario: Switch views
- **WHEN** the user selects "List" on the board
- **THEN** the user lands on `/projects/:projectId/tasks`

### Requirement: List stays in sync with edits
Changes made in the drawer from the list view SHALL show in the table at once, and a deleted task SHALL leave the table.

#### Scenario: Status change from the list
- **WHEN** the user changes a task's status in the drawer opened from the list
- **THEN** the row's status badge changes at once

### Requirement: List states
The table SHALL show skeleton rows while loading the first page, "No tasks yet" with a "New task" action for an empty project, "No tasks match the filters." with "Clear filters" when filters return nothing, and the standard error state. A 403 or 404 on the project SHALL show the not found state (PRD 12.1 rule 5).

#### Scenario: Filter returns nothing
- **WHEN** no task matches the selected filters
- **THEN** the page shows "No tasks match the filters." and "Clear filters"
