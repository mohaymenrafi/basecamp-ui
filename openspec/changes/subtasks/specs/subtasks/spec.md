# Spec Delta

## Purpose

Defines the checklist of subtasks inside a Project Camp task (adding, renaming, completing and deleting with undo) and the progress shown on board cards.

## ADDED Requirements

### Requirement: Subtask list
The drawer SHALL show a "Subtasks" section with the header "Subtasks <done>/<total>" and the subtasks sorted by creation time, oldest first. The list SHALL come from `subtasks` in the task detail response. The drawer SHALL NOT call `GET .../subtasks`.

#### Scenario: Header count
- **WHEN** a task has 5 subtasks and 2 are complete
- **THEN** the header reads "Subtasks 2/5"

### Requirement: Complete a subtask
A checkbox SHALL toggle `isCompleted`. The change SHALL show at once and revert with an error toast on failure. No success toast SHALL show.

#### Scenario: Toggle
- **WHEN** the user checks "Write tests"
- **THEN** the box is checked at once, the header count goes up, and the board card progress goes up

#### Scenario: Toggle fails
- **WHEN** the update returns 500
- **THEN** the box returns to unchecked and an error toast shows

### Requirement: Rename a subtask
Selecting a subtask title SHALL make it editable. Enter SHALL save, and Escape SHALL cancel without closing the drawer. Titles SHALL be trimmed and have 1 to 250 characters.

#### Scenario: Rename
- **WHEN** the user changes "Deploy" to "Deploy to production" and presses Enter
- **THEN** the new title shows at once and is saved

### Requirement: Add subtasks
"+ Add subtask" SHALL open an inline input. Enter SHALL create the subtask and keep the input open and empty. Escape SHALL close it. An empty title SHALL NOT create a subtask.

#### Scenario: Add two subtasks
- **WHEN** the user types "Write tests", presses Enter, types "Deploy", presses Enter
- **THEN** both subtasks appear at the end of the list and the input is still open

### Requirement: Delete with undo
Each row SHALL have a delete button that shows on hover and on keyboard focus. Delete SHALL NOT ask for confirmation. It SHALL remove the row at once and show a toast with "Undo" for 5 seconds. "Undo" SHALL create the subtask again with the same title and completion state.

#### Scenario: Undo a delete
- **WHEN** the user deletes the completed subtask "Write tests" and selects "Undo"
- **THEN** a completed subtask "Write tests" is back in the list

### Requirement: Card progress
A board card SHALL show the subtask progress as "<done>/<total>" with a small bar when the total is more than 0. It SHALL hide the progress when the total is 0. Subtask changes SHALL update the card progress at once.

#### Scenario: No subtasks
- **WHEN** a task has no subtasks
- **THEN** its card shows no progress

#### Scenario: Progress follows the drawer
- **WHEN** the user completes a subtask in the drawer
- **THEN** the card progress changes from "2/5" to "3/5" without a refetch
