# session-lifecycle Specification

## Purpose
Defines what happens in Project Camp Web when a session ends during use, so that no stale data stays visible and the user returns to the same page after logging in again.

## Requirements

### Requirement: Session end during use
When a refresh fails while the user is on an app route, the app SHALL run the logout cleanups, clear the query cache, go to `/login?redirect=<current path and search>`, and show the toast "Your session ended. Log in again." The toast SHALL show only once, even if several requests fail at the same time.

#### Scenario: Cookies cleared mid-session
- **WHEN** the session cookies are removed and the user does an action that calls the API
- **THEN** the user lands on `/login?redirect=<path>` with one toast "Your session ended. Log in again."

#### Scenario: Return to the same page
- **WHEN** that user logs in again
- **THEN** the user returns to the page they were on

### Requirement: No stale data after session end
After a session ends, no project, task or member data of that session SHALL be visible or kept in the cache.

#### Scenario: Back button after session end
- **WHEN** the session ended and the user presses the browser back button
- **THEN** the app does not show cached project data and sends the user through the guard again
