# Spec Delta

## Purpose

Defines how a Project Camp task opens in a side drawer from a shareable URL, how its title, status, assignee and description are edited and saved, and how the drawer closes safely.

## ADDED Requirements

### Requirement: Drawer opens from the URL
The drawer SHALL open when the URL has `task=<id>`. It SHALL show the task from already-loaded board data at once, then refresh it from the server. A link with `task=<id>` SHALL open the same task for any member who opens it.

#### Scenario: Open from a card
- **WHEN** the user selects a card
- **THEN** the drawer opens with the task's title, status and assignee with no loading state

#### Scenario: Open from a shared link
- **WHEN** a member opens `/projects/abc/board?task=xyz` in a new tab
- **THEN** the board loads and the drawer shows task `xyz`

### Requirement: Edit title
The title SHALL turn into an editable text field of the same size and position when selected, so nothing moves. Enter or blur SHALL save. Escape SHALL cancel and restore the old title, without closing the drawer. The request SHALL send only `title`. The title SHALL be trimmed and have 1 to 250 characters. The change SHALL show at once and revert on failure.

#### Scenario: Save with Enter
- **WHEN** the user changes the title to "Fix login redirect" and presses Enter
- **THEN** the drawer and the board card show the new title at once and a PATCH with only `title` is sent

#### Scenario: Cancel with Escape
- **WHEN** the user edits the title and presses Escape
- **THEN** the old title shows and the drawer stays open

#### Scenario: Empty title
- **WHEN** the user clears the title and presses Enter
- **THEN** no request is sent and the field shows an error

### Requirement: Status and assignee selects
Status and Assignee SHALL be selects that save on change, with an optimistic update and a revert on failure. The assignee options SHALL be the project members and "Unassigned". Choosing "Unassigned" SHALL send `assignedTo: null`.

#### Scenario: Change status
- **WHEN** the user sets Status to "Done" in the drawer
- **THEN** the card moves to the Done column at once

#### Scenario: Unassign
- **WHEN** the user selects "Unassigned"
- **THEN** a PATCH with `assignedTo: null` is sent and the card shows a dashed circle

### Requirement: Task meta
The drawer SHALL show "Created by <createdBy.username>, <relative time>" and "Updated <relative time>". The API always returns `createdBy` as a populated user, also when that user is no longer a member.

#### Scenario: Meta line
- **WHEN** rafi created the task 3 days ago and it changed 2 hours ago
- **THEN** the drawer shows "Created by rafi, 3 days ago" and "Updated 2 hours ago"

### Requirement: Description autosave
The description SHALL be a plain-text area that grows with its content. It SHALL save on blur and 1 second after the user stops typing. While saving it SHALL show "Saving…", then "Saved". On failure it SHALL show "Not saved. Retry", and "Retry" SHALL send the latest text again. It SHALL accept at most 5000 characters and show a character counter after 4500. The description SHALL render as plain text with line breaks kept and no HTML rendered.

#### Scenario: Autosave after a pause
- **WHEN** the user types and stops for 1 second
- **THEN** "Saving…" shows, then "Saved"

#### Scenario: Save fails
- **WHEN** the description save returns 500
- **THEN** "Not saved. Retry" shows and the text stays in the field

#### Scenario: HTML stays text
- **WHEN** the description contains `<b>hi</b>`
- **THEN** the drawer shows the characters `<b>hi</b>`, not bold text

#### Scenario: Counter
- **WHEN** the description reaches 4501 characters
- **THEN** a counter shows "4501 / 5000"

### Requirement: Close the drawer
Escape, the close button and a click outside the drawer SHALL close it. Closing SHALL remove `task` from the URL and return focus to the element that opened it. While open, focus SHALL stay inside the drawer. The drawer SHALL overlay the board and not move it.

#### Scenario: Escape closes and restores focus
- **WHEN** a keyboard user opens a card with Enter and then presses Escape
- **THEN** the drawer closes, the URL has no `task`, and focus is on that card

### Requirement: Missing task
If the task does not exist (404), the app SHALL close the drawer and show the toast "This task does not exist or was deleted."

#### Scenario: Deleted task link
- **WHEN** a user opens a link to a deleted task
- **THEN** the board shows with no drawer and the toast "This task does not exist or was deleted."
