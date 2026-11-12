# Spec Delta

## Purpose

Defines how Project Camp Web guides a user with an unverified email through verification. Unverified users cannot log in (D-16), so every screen in this flow is public and logged out.

## ADDED Requirements

### Requirement: Check your inbox screen
`/verify-email` SHALL be a public route with a centered card and no app shell. It SHALL NOT call `GET /users/me` or the route guard. It SHALL show the title "Check your inbox", an "I verified my email" button that goes to `/login`, and a "Use another account" link that goes to `/register`. When the `email` search param holds a valid email, the text SHALL be "We sent a verification link to <email>. Open the link to verify your email, then log in. The link expires in 20 minutes." Otherwise the text SHALL be "We sent a verification link to your email. Open the link to verify your email, then log in. The link expires in 20 minutes."

#### Scenario: Screen with email
- **WHEN** a user opens `/verify-email?email=new%40example.com`
- **THEN** the card shows "We sent a verification link to new@example.com." and the actions, and no request to `/users/me` is sent

#### Scenario: Invalid email param
- **WHEN** a user opens `/verify-email?email=not-an-email`
- **THEN** the card shows the text without an email address

### Requirement: Verified user on the inbox screen
A user whose cached `["auth","me"]` holds a verified user SHALL go to `/projects` when opening `/verify-email`. The screen SHALL NOT fetch the current user to decide this.

#### Scenario: Verified user
- **WHEN** a logged-in, verified user opens `/verify-email`
- **THEN** the user lands on `/projects`

### Requirement: Resend is hidden until the backend supports it
Until BE-25 ships, the screen SHALL NOT show "Send a new link". It SHALL show the text "Did not get the email? Check the spam folder." instead.

#### Scenario: Interim
- **WHEN** the resend flag is off and a user opens `/verify-email`
- **THEN** no "Send a new link" button shows, and the spam-folder text shows

### Requirement: Resend with cooldown (after BE-25)
When the resend flag is on, the screen SHALL show "Send a new link". Without a valid `email` param, it SHALL first show an Email field. It SHALL call `POST /users/resend-email-verification` with `{ email }`. After any non-network response, the toast "If this email needs verification, we sent a new link." SHALL show, and the button SHALL show "Sent" and stay disabled for 60 seconds. The result SHALL NOT show whether the account exists or is already verified.

#### Scenario: Resend
- **WHEN** the flag is on and the user selects "Send a new link"
- **THEN** the toast shows, and the button reads "Sent" and is disabled for 60 seconds

#### Scenario: No enumeration
- **WHEN** the resend returns 400 for an email that is already verified
- **THEN** the same toast and cooldown show as for a successful send

### Requirement: Verify link page
`/verify-email/:token` SHALL be public. It SHALL send `GET /users/verify-email/:token` exactly once per page load, also in development where effects run twice. While loading it SHALL show "Verifying your email…" with a spinner. On 200 it SHALL show the title "Your email is verified.", the text "Log in to start using Project Camp." and a "Log in" button to `/login`. On 400 it SHALL show "This link is not valid or it expired." with a "Send a new link" button to `/verify-email` and a "Log in" link.

#### Scenario: Single request in development
- **WHEN** the page mounts in React development mode
- **THEN** the network shows one verify request

#### Scenario: Valid link
- **WHEN** a user opens a valid link
- **THEN** the page shows "Your email is verified." and a "Log in" button

#### Scenario: Expired link
- **WHEN** a user opens an expired link
- **THEN** the page shows "This link is not valid or it expired.", a "Send a new link" button, and a "Log in" link

### Requirement: Defensive handling of an unverified session
If `GET /users/me` returns `isEmailVerified: false`, or any API response other than the login response is 403 with code `EMAIL_NOT_VERIFIED`, the app SHALL call `POST /users/logout`, clear the query cache, and go to `/verify-email`. No app route SHALL render content for an unverified user.

#### Scenario: Unverified session
- **WHEN** `/users/me` returns a user with `isEmailVerified: false`
- **THEN** no app content renders, the app logs out locally, and the user lands on `/verify-email`

#### Scenario: Stale cache
- **WHEN** a request returns 403 `EMAIL_NOT_VERIFIED` while the cache says the user is verified
- **THEN** the app logs out locally and shows "Check your inbox"
