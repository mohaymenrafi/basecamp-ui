# Spec Delta

## Purpose

Defines how the Project Camp board and task drawer follow task changes made by other members in real time, and how the app stays correct when events arrive twice, late, or for tasks it has not loaded.

## ADDED Requirements

### Requirement: Remote task changes appear without reload
When another member creates, updates or deletes a task in the open project, the board SHALL show the change in under 1 second on a normal connection, without a reload.

#### Scenario: Teammate moves a task
- **WHEN** the owner and a member view the same board and the owner moves a task to Done
- **THEN** the member's board shows the task in Done in under 1 second

#### Scenario: Teammate creates a task
- **WHEN** a teammate creates a task
- **THEN** it appears at the top of its column on the other boards

### Requirement: Deleted task in an open drawer
When a `task:deleted` event arrives for the task shown in the drawer, the app SHALL close the drawer and show the toast "<actor> deleted this task."

#### Scenario: Task deleted while open
- **WHEN** a member has task X open and rafi deletes task X
- **THEN** the member's drawer closes and the toast "rafi deleted this task." shows

### Requirement: Duplicate events are ignored
The app SHALL remember the last 200 event ids and ignore an event whose id it has already handled.

#### Scenario: Same event twice
- **WHEN** the same `task:created` event arrives twice
- **THEN** the board shows one card for that task

### Requirement: Stale events are ignored
For `task:updated`, the app SHALL compare the event task's `updatedAt` with the cached task and ignore the event if it is older.

#### Scenario: Late event
- **WHEN** a `task:updated` event with an older `updatedAt` arrives after a newer cached version
- **THEN** the board keeps the newer version

### Requirement: Events for tasks outside the board window
For a `task:updated` event about a task that is not on the board, the app SHALL add it only if it belongs in the 100 most recently updated tasks. Otherwise it SHALL ignore it.

#### Scenario: Task outside the window
- **WHEN** a board holds 100 tasks and an event arrives for an uncached task older than all of them
- **THEN** the board does not change

### Requirement: Own changes are not applied twice
A tab SHALL NOT apply its own task changes a second time from the socket.

#### Scenario: Own drag
- **WHEN** the user drags a task
- **THEN** the card moves once, with no flicker from an echoed event
