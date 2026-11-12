# Spec Delta

## Purpose

Defines how the Project Camp shell, board, task drawer and tables adapt to phone and tablet widths, so that the app is fully usable on mobile browsers.

## ADDED Requirements

### Requirement: Navigation on small screens
Under 768 px, the sidebar SHALL be hidden and a menu button in the topbar SHALL open it as a sheet from the left. Selecting a link SHALL close the sheet. From 768 to 1023 px, the sidebar SHALL collapse to icons with tooltips.

#### Scenario: Phone navigation
- **WHEN** a user on a 375 px screen taps the menu button and selects "Members"
- **THEN** the sheet opens, the members page loads, and the sheet closes

#### Scenario: Tablet rail
- **WHEN** a user on an 800 px screen hovers over the Board icon
- **THEN** the tooltip "Board" shows

### Requirement: Board on phones
Under 768 px, the board SHALL show one column at a time with status tabs on top that show each column's count. The selected tab SHALL be the visible column. Dropping a dragged card on a tab SHALL move the task to that status. From 768 to 1023 px, the board SHALL scroll horizontally.

#### Scenario: Switch columns
- **WHEN** a phone user taps the "Done" tab
- **THEN** the Done column shows

#### Scenario: Move by touch
- **WHEN** a phone user long-presses a card and drops it on the "Done" tab
- **THEN** the task moves to Done

### Requirement: Drawer and dialogs on phones
Under 768 px, the task drawer SHALL take the full screen width. Dialogs SHALL fit within the screen with 16 px margins.

#### Scenario: Open a task on a phone
- **WHEN** a phone user opens a task
- **THEN** the drawer fills the screen width and has a visible close button

### Requirement: Tables on phones
Under 768 px, the members table and the task list SHALL show each row as a stacked block with labels, with no horizontal scrolling of the page.

#### Scenario: Members on a phone
- **WHEN** a phone user opens the members page
- **THEN** each member shows as a block with name, email, role and joined date, and the page does not scroll sideways

### Requirement: Touch-friendly controls
On devices without hover, controls that appear on hover (card menu, subtask delete, member remove) SHALL always be visible. On touch devices, touch targets SHALL be at least 40 × 40 CSS pixels, and never smaller than 24 × 24 CSS pixels on any device.

#### Scenario: Touch device card
- **WHEN** a user on a touch device views the board
- **THEN** each card shows its "more" button
