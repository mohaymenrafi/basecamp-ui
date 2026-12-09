# route-guard Specification

## Purpose
Defines which Project Camp Web routes need a session, how the session check runs without delaying the page, and where users go when they are logged out or the server does not respond.

## Requirements

### Requirement: App routes need a session
Every route under the authenticated group SHALL require a current user. A user without a valid session SHALL go to `/login?redirect=<current path and search>`, with no session-ended toast.

#### Scenario: Logged-out user opens a board link
- **WHEN** a logged-out user opens `/projects/abc/board?task=xyz`
- **THEN** the user lands on `/login?redirect=%2Fprojects%2Fabc%2Fboard%3Ftask%3Dxyz` and no toast shows

### Requirement: The session check does not block the page
On an app route, the app SHALL render the app shell and page skeletons at once. `GET /users/me` SHALL run at the same time as the page's own queries, not before them. The app SHALL call `GET /users/me` only once per page load. Later navigations SHALL use the cached user.

#### Scenario: Parallel requests on start
- **WHEN** a logged-in user loads `/projects` with an empty cache
- **THEN** the network shows `GET /users/me` and `GET /projects` starting together

#### Scenario: No repeat call on navigation
- **WHEN** the user moves from `/projects` to a project board
- **THEN** no new `GET /users/me` request is sent

### Requirement: Offline at start
If `GET /users/me` fails with a network error on start, the app SHALL show the screen "The server did not respond." with a "Retry" button. "Retry" SHALL try the check again.

#### Scenario: API is down
- **WHEN** the API cannot be reached when the user opens `/projects`
- **THEN** the offline screen shows, and "Retry" loads the page once the API is back

### Requirement: Public auth pages redirect logged-in users
The pages `/login`, `/register`, `/forgot-password`, `/reset-password/*`, `/verify-email` and `/verify-email/*` SHALL NOT run the route guard (PRD 8.5). If a logged-in user opens `/login` or `/register`, the app SHALL go to `/projects`. A logged-out user SHALL see the form at once, with no wait for the check, and with no session-ended toast.

#### Scenario: Logged-in user opens login
- **WHEN** a logged-in user opens `/login`
- **THEN** the user lands on `/projects`

#### Scenario: Logged-out user opens login
- **WHEN** a logged-out user opens `/login`
- **THEN** the form shows immediately and stays

### Requirement: Root route
The route `/` SHALL go to `/projects`. A logged-out user SHALL then go on to `/login`.

#### Scenario: Logged-out visitor opens the root
- **WHEN** a logged-out user opens `/`
- **THEN** the user lands on the login page
