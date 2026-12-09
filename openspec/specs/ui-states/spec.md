# ui-states Specification

## Purpose
Defines the shared screen states, confirm dialog, avatar fallback and date formats, so that every screen in Project Camp Web loads, fails and confirms in the same way and with the same words.

## Requirements

### Requirement: Delayed skeletons
Loading skeletons SHALL appear only if loading takes more than 200 ms. Each skeleton SHALL have the same size as the content it replaces, so that the layout does not shift when data arrives.

#### Scenario: Fast load
- **WHEN** data arrives within 200 ms
- **THEN** no skeleton is shown

#### Scenario: Slow load
- **WHEN** data takes 1 second
- **THEN** a skeleton shows after 200 ms and the real content replaces it with no layout shift

### Requirement: Standard error state for queries
A failed page query SHALL show the title "The data did not load.", the API message, and a "Retry" button that refetches. A network error on a query SHALL NOT show a toast.

#### Scenario: Retry after an error
- **WHEN** a page query fails with 500 and the user selects "Retry"
- **THEN** the query runs again

### Requirement: Forbidden and not-found states
A page query that returns 403 SHALL show "You do not have access to this page." with a "Go to projects" action. A page query that returns 404 SHALL show the screen-specific title with a "Go to projects" action. On a project route (`/projects/:projectId/*`), a 403 SHALL show the not found state too, with "This project does not exist or you do not have access."

#### Scenario: Forbidden page
- **WHEN** a page query outside a project route returns 403 with code `FORBIDDEN`
- **THEN** the page shows "You do not have access to this page." and "Go to projects"

#### Scenario: Not a member of the project
- **WHEN** the project query on `/projects/abc/board` returns 403
- **THEN** the page shows "This project does not exist or you do not have access." and "Go to projects"

### Requirement: Empty state
An empty list SHALL show an icon, a title, one sentence and an optional action button, using the copy from the screen spec.

#### Scenario: Empty list with action
- **WHEN** a list has no items and the screen defines an action
- **THEN** the empty state shows the action button

### Requirement: Confirm dialog
Destructive actions SHALL use a confirm dialog with a title, a consequence sentence, "Cancel" and a red action button. Focus SHALL start on "Cancel", stay inside the dialog while it is open, and return to the trigger when it closes. Escape SHALL close the dialog.

#### Scenario: Keyboard user cancels
- **WHEN** a user opens the dialog and presses Enter right away
- **THEN** the dialog closes without running the action and focus returns to the trigger

### Requirement: Overlays do not move page content
Toasts, dialogs, menus and drawers SHALL render as overlays and SHALL NOT push page content.

#### Scenario: Toast appears
- **WHEN** a toast shows
- **THEN** no page element changes position

### Requirement: Avatar fallback
A user whose `avatar.url` is set and is not the backend default `https://placehold.co/200x200` SHALL get an image with a fixed width and height. Any other user SHALL get the initials of `fullname`, or of `username` if `fullname` is empty, and SHALL NOT trigger an image request.

#### Scenario: No avatar
- **WHEN** a user summary has `avatar: {}`, or `avatar.url` is `https://placehold.co/200x200`
- **THEN** the avatar shows the initials and the network has no image request for it

### Requirement: Dates use the browser locale
Relative times (for example "2 hours ago") and absolute dates SHALL be formatted with the browser's `Intl` APIs. No date library SHALL be used.

#### Scenario: Relative time
- **WHEN** a task was updated 2 hours ago
- **THEN** the UI shows "Updated 2 hours ago" in English locales
