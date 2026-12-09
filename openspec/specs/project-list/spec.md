# project-list Specification

## Purpose
Defines the Project Camp Web home screen, which lists every project the user is a member of with its role and recency, and gives a clear first action when there are none.

## Requirements

### Requirement: Project cards
`/projects` SHALL list every project where the user is a member, as cards in a grid: 1 column on mobile, 2 on tablet, 3 on desktop. Each card SHALL show the name (1 line, truncated), the description (2 lines, truncated, nothing if empty), a role badge (Owner, Admin or Member), the member count ("1 member" or "<n> members"), and "Updated <relative time>". The page SHALL request `GET /projects?limit=100` and sort the projects by `updatedAt`, newest first, on the client. The whole card SHALL be one link to the project board.

#### Scenario: Invited member sees the project
- **WHEN** a user was added to "Beta" as a member
- **THEN** the list shows a "Beta" card with the badge "Member"

#### Scenario: Card opens the board
- **WHEN** the user selects the "Alpha" card
- **THEN** the user lands on `/projects/<alphaId>/board`

#### Scenario: Member count
- **WHEN** a project has `memberCount: 1`
- **THEN** the card shows "1 member"

### Requirement: More than 100 projects
If the project list response has `pagination.hasNextPage: true`, the page SHALL show "This list shows your 100 newest projects." below the grid.

#### Scenario: Large account
- **WHEN** the user is a member of 120 projects
- **THEN** 100 cards show and the notice shows below them

### Requirement: Project list states
While loading, the page SHALL show 6 skeleton cards of the same size as real cards. With no projects, it SHALL show the title "No projects yet", the text "Create a project to start, or ask a teammate to add you." and a "New project" button. On error it SHALL show the standard error state with "Retry".

#### Scenario: New user
- **WHEN** a user with no projects opens `/projects`
- **THEN** the empty state shows with a "New project" button

### Requirement: Page title
The page header SHALL show "Projects" and a "New project" button. The document title SHALL be "Projects · Project Camp".

#### Scenario: Header
- **WHEN** the user opens `/projects`
- **THEN** the header shows "Projects" and "New project"
