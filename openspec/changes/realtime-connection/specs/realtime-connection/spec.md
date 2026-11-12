# Spec Delta

## Purpose

Defines when the Project Camp Web socket connects and disconnects, how it authenticates and recovers from drops, and how it joins and leaves project rooms so that users get updates only for projects they can access.

## ADDED Requirements

### Requirement: Connect only for verified users
The socket SHALL connect only after the current user is loaded and has a verified email. It SHALL disconnect on logout and when the session ends. Pages for logged-out users SHALL NOT load the socket code.

#### Scenario: Verified login
- **WHEN** a verified user logs in
- **THEN** the socket connects

#### Scenario: Unverified user
- **WHEN** an unverified user is on "Check your inbox"
- **THEN** no socket connection is opened

#### Scenario: Login page bundle
- **WHEN** a visitor loads `/login`
- **THEN** no socket.io code is downloaded

### Requirement: Socket authentication recovery
When the connection fails with `UNAUTHORIZED`, the app SHALL run the session refresh one time and connect again. If the refresh fails, the app SHALL end the session. When the connection fails with `EMAIL_NOT_VERIFIED`, the app SHALL apply the verification gate. For other connection errors the app SHALL rely on the built-in reconnection with backoff and SHALL NOT add its own retry loop.

#### Scenario: Expired access token at handshake
- **WHEN** the handshake fails with `UNAUTHORIZED` and the refresh succeeds
- **THEN** the socket connects on the second attempt

#### Scenario: Refresh fails
- **WHEN** the handshake fails with `UNAUTHORIZED` and the refresh fails
- **THEN** the session ends and the user goes to login

### Requirement: Sender identification
While the socket is connected, every mutating API request SHALL carry `X-Socket-Id` with the socket id, so that the server does not send the user's own events back to the same tab.

#### Scenario: Own move is not echoed
- **WHEN** the user drags a task in tab A
- **THEN** tab A does not receive its own `task:updated` event and the card does not flicker

### Requirement: Project rooms
When the user enters any route under `/projects/:projectId`, the app SHALL emit `project:join` with that id. When the user leaves that project, it SHALL emit `project:leave`. Moving between pages of the same project SHALL NOT leave and join again. If the join ack is not `ok`, the app SHALL NOT retry, and the REST queries SHALL show the forbidden or not-found state.

#### Scenario: Move between board and members
- **WHEN** the user goes from the board to the members page of the same project
- **THEN** no `project:leave` or `project:join` is emitted

#### Scenario: Switch projects
- **WHEN** the user goes from project A to project B
- **THEN** the app emits `project:leave` for A and `project:join` for B

#### Scenario: Forbidden join
- **WHEN** the join ack is `{ ok: false, error: "FORBIDDEN" }`
- **THEN** the app does not emit `project:join` again for that visit

### Requirement: Correct data after reconnect
After a reconnect, the app SHALL join the current project room again and refetch the current project's data and the project list, so that missed events cannot leave wrong data on screen.

#### Scenario: Network drop
- **WHEN** the network drops for 30 seconds while a teammate moves a task, then returns
- **THEN** the board shows the moved task in its new column without a page reload
