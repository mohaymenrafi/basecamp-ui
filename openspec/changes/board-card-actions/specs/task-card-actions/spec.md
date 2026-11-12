# Spec Delta

## Purpose

Defines the quick actions on a Project Camp board card (move to another status, copy link, delete) and copying a task link from the drawer, as a way to act without dragging or opening the task.

## ADDED Requirements

### Requirement: Card menu
Each board card SHALL have a "more" button that opens a menu with "Move to", "Copy link", and "Delete" when the user's role allows `task.delete`. The button SHALL be reachable with the keyboard and SHALL NOT open the drawer.

#### Scenario: Member menu
- **WHEN** a member opens a card's menu
- **THEN** the menu shows "Move to" and "Copy link" and no "Delete"

#### Scenario: Keyboard access
- **WHEN** a keyboard user tabs to a card's "more" button and presses Enter
- **THEN** the menu opens and the drawer does not open

### Requirement: Move to
"Move to" SHALL list the statuses other than the current one. Choosing one SHALL move the card at once with the same update and failure behavior as dragging, and SHALL NOT show a success toast.

#### Scenario: Move without dragging
- **WHEN** the user chooses "Move to" → "Done" on a To do card
- **THEN** the card moves to Done at once

#### Scenario: Move fails
- **WHEN** the update fails
- **THEN** the card returns and "The task did not move. Try again." shows

### Requirement: Copy link
"Copy link" on a card and the link button in the drawer header SHALL copy the full URL of the current view with `?task=<id>` and show the toast "Link copied."

#### Scenario: Copy from the drawer
- **WHEN** the user selects the link button in the drawer of task `xyz`
- **THEN** the clipboard holds `https://camp.mhabdullah.com/projects/<id>/board?task=xyz` and "Link copied." shows

### Requirement: Delete from the card
"Delete" SHALL open the same confirm dialog as the drawer and behave the same way.

#### Scenario: Delete from the card
- **WHEN** an owner confirms "Delete" from a card menu
- **THEN** the card leaves the board and "Task deleted." shows
