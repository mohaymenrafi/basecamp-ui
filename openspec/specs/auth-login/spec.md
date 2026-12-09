# auth-login Specification

## Purpose
Defines how a user starts a session in Project Camp Web with one identifier field and a password, what feedback they get on failure, and how they return safely to the page they came from.

## Requirements

### Requirement: Login form
The `/login` page SHALL show the field "Email or username" (autofocus, `autocomplete="username"`), the field "Password" (`autocomplete="current-password"`) with a show/hide toggle, a "Log in" button, and a "Create an account" link to `/register`. Pressing Enter in any field SHALL submit. While the request runs, the button SHALL show a spinner and be disabled.

#### Scenario: Submit with Enter
- **WHEN** the user types valid credentials and presses Enter in the password field
- **THEN** the form submits

#### Scenario: Request in flight
- **WHEN** the login request is running
- **THEN** the "Log in" button shows a spinner and cannot be pressed again

### Requirement: One identifier field
If the identifier contains `@`, the login request SHALL send it as `email`. Otherwise it SHALL send it as `username`.

#### Scenario: Email identifier
- **WHEN** the user logs in with `rafi@example.com`
- **THEN** the request body has `email: "rafi@example.com"` and no `username`

#### Scenario: Username identifier
- **WHEN** the user logs in with `rafi`
- **THEN** the request body has `username: "rafi"` and no `email`

### Requirement: Successful login
After a successful login, the app SHALL fetch the current user and store it as the cached current user. It SHALL then go to the `redirect` path, or to `/projects` if there is none.

#### Scenario: Plain login
- **WHEN** a user with valid credentials logs in from `/login`
- **THEN** the user reaches `/projects` in one submit

#### Scenario: Return after session end
- **WHEN** a user logs in from `/login?redirect=/projects/abc/board`
- **THEN** the user lands on `/projects/abc/board`

### Requirement: Safe redirect
The app SHALL accept a `redirect` value only if it starts with `/` and does not start with `//`, and is not an absolute URL. Otherwise it SHALL use `/projects`.

#### Scenario: Open redirect attempt
- **WHEN** a user logs in from `/login?redirect=//evil.example`
- **THEN** the user lands on `/projects`

#### Scenario: Absolute URL
- **WHEN** a user logs in from `/login?redirect=https://evil.example`
- **THEN** the user lands on `/projects`

### Requirement: Login error feedback
The login form SHALL show these errors. 401: the form error "The email, username, or password is not correct." The API sends one 401 for an unknown user and a wrong password. 400 (no email or username) SHALL show the same form error. 422: the field errors from the response. 429: "Too many attempts. Wait one minute and try again." Network error: "The server did not respond. Check your connection and try again."

#### Scenario: Wrong credentials
- **WHEN** the login returns 401
- **THEN** the form shows "The email, username, or password is not correct."

#### Scenario: Rate limited
- **WHEN** the login returns 429
- **THEN** the form shows "Too many attempts. Wait one minute and try again."

### Requirement: Unverified email at login
If the login returns 403 with code `EMAIL_NOT_VERIFIED`, the app SHALL NOT show a form error. It SHALL go to `/verify-email?email=<identifier>` when the identifier contains `@`, and to `/verify-email` otherwise. The `redirect` param is not kept.

#### Scenario: Unverified user logs in with email
- **WHEN** an unverified user logs in with `new@example.com` and the right password
- **THEN** the user lands on `/verify-email?email=new%40example.com`

#### Scenario: Unverified user logs in with username
- **WHEN** an unverified user logs in with `newuser`
- **THEN** the user lands on `/verify-email` with no `email` param

### Requirement: Login page is static
The `/login` page SHALL be prerendered at build time, and its HTML SHALL contain the form, so that the form renders before JavaScript runs.

#### Scenario: HTML contains the form
- **WHEN** a client fetches `/login` with JavaScript off
- **THEN** the HTML contains the identifier field, the password field and the "Log in" button
