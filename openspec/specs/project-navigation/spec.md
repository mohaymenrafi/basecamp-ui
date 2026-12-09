# project-navigation Specification

## Purpose
Defines the sidebar navigation of Project Camp Web: the list of the user's projects and the links inside the project that is open.

## Requirements

### Requirement: Sidebar project list
The sidebar SHALL list the user's projects from the project list, sorted by `updatedAt`, newest first, with a "New project" action. The current project SHALL be marked as active.

#### Scenario: Order
- **WHEN** project "Beta" was updated after "Alpha"
- **THEN** "Beta" is above "Alpha" in the sidebar

### Requirement: Project links on project routes
On routes under `/projects/:projectId`, the sidebar SHALL show links to Board and Members, and to Settings only if the user's role allows `project.update`. On other routes, these links SHALL NOT show.

#### Scenario: Owner sees settings
- **WHEN** the owner opens a project board
- **THEN** the sidebar shows Board, Members and Settings

#### Scenario: Member does not see settings
- **WHEN** a member opens a project board
- **THEN** the sidebar shows Board and Members and no Settings link

#### Scenario: Outside a project
- **WHEN** the user is on `/projects`
- **THEN** no project links show

### Requirement: Role comes from the project
Permission checks for a project SHALL use the `myRole` value of that project.

#### Scenario: Role lookup
- **WHEN** the project response has `myRole: "admin"`
- **THEN** permission checks for that project use the admin role
