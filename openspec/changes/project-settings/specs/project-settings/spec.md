# Spec Delta

## Purpose

Defines the settings page of a Project Camp project, where the owner renames, describes and deletes the project.

## ADDED Requirements

### Requirement: Owner-only page
`/projects/:projectId/settings` SHALL be available only when the user's role allows `project.update`. Other roles SHALL see the forbidden state. The document title SHALL be "Settings · <Project> · Project Camp".

#### Scenario: Admin opens settings
- **WHEN** an admin opens the settings URL
- **THEN** the page shows "You do not have access to this page."

### Requirement: Edit name and description
The General section SHALL show the Name (3 to 100 characters) and Description (at most 1000 characters) fields with the current values, and a "Save changes" button that stays disabled until a field changes. On success the app SHALL update the project everywhere it shows (header, sidebar, list) and show "Changes saved." On 409 the Name field SHALL show "You already have a project with this name."

#### Scenario: Rename
- **WHEN** the owner renames "Alpha" to "Alpha v2" and saves
- **THEN** the header and the sidebar show "Alpha v2" and "Changes saved." shows

#### Scenario: Role stays after save
- **WHEN** the owner saves and the `PATCH` response has no `myRole`
- **THEN** the cached project keeps `myRole: "owner"` and the settings page stays open

#### Scenario: No changes
- **WHEN** the owner opens settings and changes nothing
- **THEN** "Save changes" is disabled

### Requirement: Delete with typed confirmation
The Danger zone SHALL have "Delete project". It SHALL open a dialog that explains that the project, its members' access, its tasks, its subtasks and its notes will be deleted, and asks the owner to type the project name. The delete button SHALL stay disabled until the typed text matches the name exactly. After delete, the app SHALL go to `/projects`, remove the project from the sidebar and list, and show "Project deleted."

#### Scenario: Mistyped name
- **WHEN** the owner types "alpha" for the project "Alpha"
- **THEN** the delete button stays disabled

#### Scenario: Delete
- **WHEN** the owner types "Alpha" exactly and confirms
- **THEN** the user lands on `/projects`, "Alpha" is gone, and "Project deleted." shows
