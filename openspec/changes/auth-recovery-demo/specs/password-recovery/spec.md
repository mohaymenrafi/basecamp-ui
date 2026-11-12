# Spec Delta

## Purpose

Defines how a Project Camp user who forgot their password gets a reset link and sets a new password, without the app revealing which emails have accounts.

## ADDED Requirements

### Requirement: Forgot password link
The login form SHALL show a "Forgot password?" link to `/forgot-password`.

#### Scenario: Link
- **WHEN** the user selects "Forgot password?"
- **THEN** the user lands on `/forgot-password`

### Requirement: Request a reset link
`/forgot-password` SHALL show an Email field, a "Send reset link" button and a "Back to log in" link. After any response except a network error or 422, the page SHALL show "If an account uses this email, we sent a reset link. Check your inbox." The page SHALL be static.

#### Scenario: Unknown email
- **WHEN** the user submits an email with no account and the API returns 400
- **THEN** the page shows "If an account uses this email, we sent a reset link. Check your inbox."

#### Scenario: Known email
- **WHEN** the user submits a registered email
- **THEN** the page shows the same message

#### Scenario: Network error
- **WHEN** the request fails with a network error
- **THEN** the form shows "The server did not respond. Check your connection and try again."

### Requirement: Set a new password
`/reset-password/:token` SHALL show New password and Confirm password (6 or more characters, matching) and "Set new password". On 200 the app SHALL go to `/login` with the toast "Your password changed. Log in with the new password." On 404 it SHALL show "This link is not valid or it expired." and a link to `/forgot-password`.

#### Scenario: Valid link
- **WHEN** the user sets a new password from a valid link
- **THEN** the user lands on `/login` with the toast

#### Scenario: Expired link
- **WHEN** the reset request returns 404
- **THEN** the page shows "This link is not valid or it expired." and a link to request a new one
