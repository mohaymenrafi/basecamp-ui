# app-shell Specification

## Purpose
Defines the frame around every authenticated page in Project Camp Web (sidebar, topbar, account menu and page header), page titles, and the exclusion of private pages from search engines.

## Requirements

### Requirement: Shell layout
At widths of 1024 px and more, every authenticated page SHALL show a sidebar on the left, a topbar across the top, and the page content to the right of the sidebar. The topbar SHALL show the Project Camp wordmark linking to `/projects`, a connection status area, and the account menu trigger. The shell SHALL render at once, before the current user loads.

#### Scenario: Shell on first load
- **WHEN** a logged-in user opens `/projects`
- **THEN** the sidebar and topbar render before any data arrives

### Requirement: Account menu
The avatar in the topbar SHALL open a menu with the username and email (read-only), an "Account" item that goes to `/account`, and a "Log out" item that logs the user out. The menu SHALL work with the keyboard: open with Enter or Space, move with arrow keys, close with Escape, and return focus to the trigger.

#### Scenario: Log out from the menu
- **WHEN** the user opens the account menu and selects "Log out"
- **THEN** the user is logged out and lands on `/login`

#### Scenario: Keyboard use
- **WHEN** the user focuses the avatar, presses Enter, then Escape
- **THEN** the menu opens, closes, and focus is back on the avatar

### Requirement: Stable connection status area
The connection status area in the topbar SHALL have a fixed width, so that a status change never moves other topbar items.

#### Scenario: Status text changes
- **WHEN** the status text changes from empty to "Live"
- **THEN** no other topbar element moves

### Requirement: Document titles
Every page SHALL set the document title to `<Page> · <Project> · Project Camp` on project pages and `<Page> · Project Camp` on other pages.

#### Scenario: Board title
- **WHEN** the user opens the board of project "Alpha"
- **THEN** the document title is "Board · Alpha · Project Camp"

### Requirement: Private pages are not indexed
Every authenticated route SHALL include `<meta name="robots" content="noindex">`.

#### Scenario: Robots meta
- **WHEN** a crawler fetches `/projects`
- **THEN** the HTML contains the noindex robots meta tag
