# Spec Delta

## Purpose

Defines how a Project Camp member creates a task with its full details from the drawer, and where they land afterwards.

## ADDED Requirements

### Requirement: Create mode
"New task" in the board header SHALL open the drawer in create mode with the fields Title (required, 1 to 250 characters, trimmed), Status (default Backlog), Assignee (members and Unassigned, default Unassigned) and Description (at most 5000 characters), and a "Create task" button. The button SHALL show a spinner and be disabled while the request runs.

#### Scenario: Open create mode
- **WHEN** the user selects "New task"
- **THEN** the drawer opens with an empty Title field focused and Status set to Backlog

#### Scenario: Missing title
- **WHEN** the user selects "Create task" with an empty title
- **THEN** the Title field shows an error and no request is sent

### Requirement: After create
On success, the new task SHALL appear on the board in its status column, and the drawer SHALL show the new task in view mode.

#### Scenario: Create with all fields
- **WHEN** the user creates "Deploy API" with status To do, assignee rafi and a description
- **THEN** the To do column shows the card with rafi's avatar, and the drawer shows the task

### Requirement: Create errors
Field errors from the server SHALL show on their fields. Other errors SHALL follow the global mutation error rules.

#### Scenario: Assignee no longer a member
- **WHEN** the API rejects the assignee with 400 "Assigned user is not a member of the project" (no `field` in `errors`)
- **THEN** the form error area shows the server message, and the members query is invalidated so the Assignee options refresh
