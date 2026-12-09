# board-view Specification

## Purpose
Defines the Kanban board of a Project Camp project: its columns, card content and order, the 100-task window, and how the board looks while loading, when empty, and when the user has no access.

## Requirements

### Requirement: Four status columns
The board SHALL show 4 columns in this order: Backlog, To do, In progress, Done. Each column header SHALL show the number of tasks in that column. A count change SHALL NOT shift the header layout.

#### Scenario: Column order and counts
- **WHEN** a project has 3 backlog, 5 todo, 2 in-progress and 8 done tasks
- **THEN** the columns read "Backlog 3", "To do 5", "In progress 2", "Done 8" from left to right

### Requirement: Board fits laptop widths
At window widths of 1280 px and more, all four columns SHALL be visible at once, with no horizontal scrolling. In narrower windows the board area SHALL scroll horizontally, and the page itself SHALL NOT scroll horizontally.

#### Scenario: Common laptop width
- **WHEN** a user opens a board in a 1440 px wide window with the sidebar open
- **THEN** Backlog, To do, In progress and Done are all fully visible

#### Scenario: Narrow window
- **WHEN** the window is 1100 px wide
- **THEN** the board area scrolls horizontally and the page does not

### Requirement: Columns scroll on their own
Each column SHALL scroll its own cards when they do not fit its height. Column headers SHALL stay visible while a column scrolls. Scrolling one column SHALL NOT move the other columns or the page.

#### Scenario: Long Done column
- **WHEN** Done holds 60 tasks, In progress holds 2, and the user scrolls Done to its end
- **THEN** the 2 In progress cards and every column header stay visible

#### Scenario: Scroll at the end of a column
- **WHEN** the user keeps scrolling after reaching the end of a column
- **THEN** the page does not scroll or bounce

### Requirement: Card order
In each column, tasks SHALL be sorted by `updatedAt`, newest first.

#### Scenario: Recently changed task on top
- **WHEN** task A was updated after task B in the same column
- **THEN** task A is above task B

### Requirement: Task card content
Each card SHALL show the title (at most 2 lines, then truncated) and the avatar of `assignedTo`: `avatar.url` if set, otherwise the initials of `fullname`, or of `username` if `fullname` is empty. A task with `assignedTo: null` SHALL show a dashed circle. Selecting a card SHALL add `task=<id>` to the URL, which opens the task drawer.

#### Scenario: Unassigned task
- **WHEN** a task has no assignee
- **THEN** its card shows a dashed circle

#### Scenario: Open a task
- **WHEN** the user selects the card of task `xyz`
- **THEN** the URL becomes `/projects/<id>/board?task=xyz`

### Requirement: Parallel data loading
The board SHALL request the project, the tasks (`limit=100`, `sort=-updatedAt`) and the members at the same time.

#### Scenario: No waterfall
- **WHEN** the user opens a board with an empty cache
- **THEN** the three requests start together

### Requirement: 100-task window
The board SHALL load the 100 most recently updated tasks. If `pagination.total` is more than 100, the board SHALL show "This board shows the 100 most recently updated tasks. Use the list view to see all tasks." with a link to the list view, in the same render as the board data, so that no content moves.

#### Scenario: Large project
- **WHEN** a project has 140 tasks
- **THEN** the notice shows above the columns from the first render of the data

### Requirement: Board states
While loading, the board SHALL show 4 columns with 3 skeleton cards each, sized like real cards. A project with 0 tasks SHALL keep the columns visible and show "No tasks yet. Add the first task." in the Backlog column. A 403 or a 404 on the project SHALL show the not found state "This project does not exist or you do not have access." (a non-member now gets 404, BE-26 done; the 403 case stays as a defense).

#### Scenario: Empty project
- **WHEN** the user opens a new project
- **THEN** the 4 columns show and Backlog says "No tasks yet. Add the first task."

#### Scenario: Unknown project
- **WHEN** the user opens a board for a project id that does not exist
- **THEN** the page shows "This project does not exist or you do not have access."

#### Scenario: Not a member
- **WHEN** the API returns 403 for the project because the user is not a member
- **THEN** the page shows the same not found state

### Requirement: Project root redirect and title
`/projects/:projectId` SHALL go to `/projects/:projectId/board`. The board header SHALL show the project name, and the document title SHALL be "Board · <Project> · Project Camp".

#### Scenario: Project root
- **WHEN** the user opens `/projects/abc`
- **THEN** the user lands on `/projects/abc/board`

### Requirement: One card change re-renders one card
A change to one task SHALL re-render only that task's card and its column, not every card on the board.

#### Scenario: Update one task
- **WHEN** one task's title changes in the cache
- **THEN** the React profiler shows renders only for that card and its column
