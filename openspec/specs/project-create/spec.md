# project-create Specification

## Purpose
Defines how a user creates a project in Project Camp Web from a dialog, the validation that matches the backend, and where the user lands afterwards.

## Requirements

### Requirement: Create project dialog
"New project" SHALL open a dialog with Name and Description fields and a "Create project" button. Name SHALL be trimmed and have 3 to 100 characters ("Use 3 to 100 characters."). Description SHALL be optional, trimmed, and at most 1000 characters ("Use 1000 characters or fewer.").

#### Scenario: Name too short
- **WHEN** the user submits the name `ab`
- **THEN** the Name field shows "Use 3 to 100 characters." and no request is sent

### Requirement: Successful create
On 201 the app SHALL close the dialog, refresh the project list, go to the new project's board, and show the toast "Project created."

#### Scenario: Create a first project
- **WHEN** the user creates "Alpha"
- **THEN** the user lands on the Alpha board, the toast "Project created." shows, and "Alpha" is in the sidebar

### Requirement: Duplicate name
On 409 the Name field SHALL show "You already have a project with this name." and the dialog SHALL stay open.

#### Scenario: Duplicate
- **WHEN** the user creates a project with a name they already use
- **THEN** the Name field shows "You already have a project with this name."
