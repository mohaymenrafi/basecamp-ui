# Proposal

## Why

The account menu links to "Account". Users need a place to see their profile and change their password, without asking anyone.

## What Changes

- Add `/account` with two sections.
- Profile (read-only): avatar, username, email, "Member since <date>".
- Change password: Current password, New password, Confirm new password. 400 shows "The current password is not correct." 200 clears the form and shows "Password changed."

PRD IDs covered: 11.14, 9.1 (`/account`), 16.2 (change password).

Backend dependencies: none beyond the existing `POST /users/change-password`.

Changes that must be applied before this one: `app-shell`. P0 must be deployed.

## Capabilities

### New Capabilities
- `account`: The user's own profile view and password change.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/app/(app)/account/page.tsx`, `src/features/account/**`.
