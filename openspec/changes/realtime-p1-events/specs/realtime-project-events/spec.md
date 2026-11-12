# Spec Delta

## Purpose

Defines how subtasks, members, project details and the user's own project access in Project Camp Web follow changes made by other members in real time, and how users leave a project they can no longer access.

## ADDED Requirements

### Requirement: Bulk task deletes
A `task:bulk-deleted` event SHALL remove every listed task from the caches, with the same drawer behavior as a single delete.

#### Scenario: Bulk delete
- **WHEN** a `task:bulk-deleted` event lists 3 task ids
- **THEN** the 3 cards leave the board

### Requirement: Live subtasks
Subtask events SHALL update the open task's checklist and the card progress without a reload.

#### Scenario: Teammate completes a subtask
- **WHEN** a teammate checks a subtask of task X
- **THEN** another member with task X open sees it checked, and the card shows the new progress

### Requirement: Live members
Member events SHALL refresh the members list. When the current user's own role changes, the app SHALL refresh the project, so that controls match the new role. When a member is removed, the board SHALL refresh, because their tasks were unassigned.

#### Scenario: Demoted while viewing
- **WHEN** the owner demotes an admin who has the members page open
- **THEN** the admin's "Add member" button disappears without a reload

### Requirement: Live project details
A `project:updated` event SHALL update the project name and description everywhere they show.

#### Scenario: Rename
- **WHEN** the owner renames the project
- **THEN** other members see the new name in the header and sidebar

### Requirement: Project deleted
On `project:deleted`, the app SHALL remove that project's cached data. If the user is on a page of that project, the app SHALL go to `/projects` and show "<actor> deleted this project."

#### Scenario: Viewing a deleted project
- **WHEN** rafi deletes the project that a member is viewing
- **THEN** the member lands on `/projects` with the toast "rafi deleted this project."

### Requirement: Access granted
On `project:access-granted`, the app SHALL refresh the project list and show "<actor> added you to <project>."

#### Scenario: Added to a project
- **WHEN** rafi adds the user to "Beta"
- **THEN** "Beta" appears in the sidebar and the toast "rafi added you to Beta." shows

### Requirement: Access revoked
On `project:access-revoked`, the app SHALL remove that project's cached data. If the user is on a page of that project, the app SHALL go to `/projects`. It SHALL show "You no longer have access to <projectName>." No data of that project SHALL stay visible.

#### Scenario: Removed while viewing
- **WHEN** a member is removed from "Alpha" while viewing its board
- **THEN** the member lands on `/projects`, "Alpha" is gone, and "You no longer have access to Alpha." shows
