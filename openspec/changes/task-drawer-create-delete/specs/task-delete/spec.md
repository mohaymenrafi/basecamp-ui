# Spec Delta

## Purpose

Defines how owners and admins delete a Project Camp task with a confirmation step, and guarantees that members never see the delete control.

## ADDED Requirements

### Requirement: Delete control by role
"Delete task" SHALL show in the drawer only when the user's role allows `task.delete` (owner and admin). Members SHALL NOT see it.

#### Scenario: Member opens a task
- **WHEN** a member opens a task drawer
- **THEN** there is no "Delete task" control

#### Scenario: Admin opens a task
- **WHEN** an admin opens a task drawer
- **THEN** "Delete task" shows at the bottom

### Requirement: Confirm and delete
"Delete task" SHALL open a confirm dialog with the title "Delete this task?", the text "This deletes the task and its subtasks. You cannot undo this.", "Cancel" and a red "Delete task" button. Confirming SHALL send `DELETE /projects/:projectId/tasks/:taskId`. On success the drawer SHALL close, the card SHALL leave the board, and the toast "Task deleted." SHALL show.

#### Scenario: Delete a task
- **WHEN** an owner confirms the delete
- **THEN** the drawer closes, the card is gone, and "Task deleted." shows

#### Scenario: Cancel
- **WHEN** the user selects "Cancel" in the dialog
- **THEN** nothing is deleted and the drawer stays open
