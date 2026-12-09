# board-drag-drop Specification

## Purpose
Defines how users change a task's status on the Project Camp board by dragging its card, with a pointer, touch or the keyboard, and what happens when the server rejects the move.

## Requirements

### Requirement: Drag to change status
A user SHALL be able to drag a card to another column with a pointer, touch or the keyboard. A drop on another column SHALL move the card at once and send `PATCH /projects/:projectId/tasks/:taskId` with only the new `status`.

#### Scenario: Pointer drag
- **WHEN** the user drags a card from To do and drops it on Done
- **THEN** the card shows in Done at once and one PATCH with `{ "status": "done" }` is sent

#### Scenario: Keyboard drag
- **WHEN** the user focuses a card, presses Space, presses the right arrow twice and presses Space
- **THEN** the card moves two columns to the right and the status update is sent

#### Scenario: Persisted move
- **WHEN** the user drags a task to Done and reloads the page
- **THEN** the task is still in Done

### Requirement: Revert on failure
If the status update fails, the card SHALL return to its old column and the toast "The task did not move. Try again." SHALL show.

#### Scenario: Server error
- **WHEN** the PATCH returns 500
- **THEN** the card goes back to its old column and the toast shows

### Requirement: Same-column drop does nothing
A drop in the same column SHALL NOT send a request, because the API has no order field.

#### Scenario: Drop in place
- **WHEN** the user drags a card and drops it in its own column
- **THEN** no request is sent and the card stays where it was

### Requirement: Smooth dragging
During a drag, the original card SHALL stay in place in the DOM and a floating copy SHALL follow the pointer. Dragging SHALL stay smooth (no dropped frames visible) with 100 cards on a mid-range laptop. With `prefers-reduced-motion: reduce`, drag and drop animations SHALL be off.

#### Scenario: Reduced motion
- **WHEN** a user with reduced motion drops a card
- **THEN** the card appears in the new column with no animation

### Requirement: Drag announcements
Screen readers SHALL hear when a drag starts, which column the card is over, and where it was dropped or that the drag was cancelled.

#### Scenario: Screen reader drop
- **WHEN** a screen-reader user drops "Fix login" on Done
- **THEN** the live region announces that "Fix login" moved to Done
