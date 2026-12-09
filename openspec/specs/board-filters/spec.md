# board-filters Specification

## Purpose
Defines how users narrow the Project Camp board by title text and by assignee, how the filters live in the URL so a filtered board can be shared, and how users get back to all tasks.

## Requirements

### Requirement: Title search
The board SHALL have a search box that filters the loaded tasks by title, case-insensitive, on the client. The text in the box SHALL update on every key press with no delay. The `q` search param SHALL update 150 ms after the user stops typing.

#### Scenario: Case-insensitive match
- **WHEN** the user types `login` and a task is titled "Fix Login bug"
- **THEN** the board shows that task and hides tasks whose titles do not contain "login"

#### Scenario: URL update
- **WHEN** the user types `api` and stops
- **THEN** after 150 ms the URL contains `q=api`

#### Scenario: Shared link
- **WHEN** another user opens a board URL with `q=api`
- **THEN** the search box shows `api` and the board is filtered

### Requirement: Assignee filter
The board SHALL have an assignee filter with the options All, Me, Unassigned, and one option per project member. The value SHALL go to the `assignee` search param: `me`, `unassigned`, or a member's user id. The filter SHALL run on the client and compare with `assignedTo.id`.

#### Scenario: My tasks
- **WHEN** the user selects "Me"
- **THEN** only tasks assigned to the current user show and the URL contains `assignee=me`

#### Scenario: Unassigned
- **WHEN** the user selects "Unassigned"
- **THEN** only tasks with `assignedTo: null` show and the URL contains `assignee=unassigned`

### Requirement: Filters combine and counts follow
The search and the assignee filter SHALL apply together. Column counts SHALL show the number of visible tasks in each column.

#### Scenario: Both filters
- **WHEN** the user searches `api` and selects "Me"
- **THEN** only tasks assigned to the user whose titles contain "api" show, and each column count matches its visible cards

### Requirement: No matches
When the filters hide every task, the board SHALL show "No tasks match the filters." and a "Clear filters" button that removes `q` and `assignee`.

#### Scenario: Clear filters
- **WHEN** no task matches and the user selects "Clear filters"
- **THEN** all tasks show and the URL has no `q` or `assignee`
