# auth-logout Specification

## Purpose
Defines how a user ends a session in Project Camp Web, and guarantees that local data is cleared even when the server cannot be reached.

## Requirements

### Requirement: Logout clears local state
Logout SHALL call `POST /users/logout`, run every registered cleanup (for example the socket disconnect), clear the whole query cache, and go to `/login`, or to a target path that the caller gives (for example `/verify-email`). If the request fails, the app SHALL still clean up and go to `/login`.

#### Scenario: Normal logout
- **WHEN** the user logs out
- **THEN** the cookies are cleared by the API, the cache is empty, and the user is on `/login`

#### Scenario: Logout while offline
- **WHEN** the logout request fails with a network error
- **THEN** the cache is empty and the user is on `/login`

#### Scenario: No data after logout
- **WHEN** the user logs out and another user logs in in the same tab
- **THEN** no project or task data of the first user appears
