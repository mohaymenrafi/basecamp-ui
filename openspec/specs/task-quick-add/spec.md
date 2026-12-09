# task-quick-add Specification

## Purpose
Defines how users create several tasks quickly from the bottom of a Project Camp board column without leaving the board.

## Requirements

### Requirement: Inline add per column
Each column SHALL have "+ Add task" at the bottom. It SHALL open an inline title input. Enter SHALL create a task with the column's status and keep the input open and empty for the next task. Escape SHALL close the input without creating anything. An empty or whitespace-only title SHALL NOT create a task. Titles SHALL be trimmed and have 1 to 250 characters.

#### Scenario: Add two tasks in a row
- **WHEN** the user opens "+ Add task" in To do, types "Write tests", presses Enter, types "Deploy", presses Enter
- **THEN** two tasks with status `todo` are created and the input is still open

#### Scenario: Add in a long column
- **WHEN** a column has more cards than fit, the user has scrolled it down, and the user creates a task with "+ Add task"
- **THEN** "+ Add task" was visible without scrolling, the column shows its top with the new card, and the input is still open

#### Scenario: Cancel
- **WHEN** the user presses Escape in the input
- **THEN** the input closes and no task is created

### Requirement: Pending card
While the create request runs, the new task SHALL show at the top of the column at 60 % opacity. On success it SHALL become a normal card. On failure the pending card SHALL disappear and an error toast SHALL show.

#### Scenario: Create fails
- **WHEN** the create request returns 500
- **THEN** the pending card disappears and the toast "Something went wrong. Try again." shows
