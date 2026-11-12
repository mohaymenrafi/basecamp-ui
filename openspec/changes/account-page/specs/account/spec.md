# Spec Delta

## Purpose

Defines the Project Camp account page, where a user sees their profile and changes their password.

## ADDED Requirements

### Requirement: Profile
`/account` SHALL show the user's avatar, username, email and "Member since <date>", read-only. The document title SHALL be "Account · Project Camp".

#### Scenario: Profile content
- **WHEN** a user who registered on Oct 7, 2026 opens `/account`
- **THEN** the page shows their username, email and "Member since Oct 7, 2026"

### Requirement: Change password
The page SHALL have a form with Current password, New password and Confirm new password. New password SHALL have 6 or more characters ("Use 6 or more characters."), and the confirmation SHALL match ("The passwords do not match."). On 400 the Current password field SHALL show "The current password is not correct." On 200 the form SHALL clear and the toast "Password changed." SHALL show.

#### Scenario: Wrong current password
- **WHEN** the change-password request returns 400
- **THEN** the Current password field shows "The current password is not correct."

#### Scenario: Success
- **WHEN** the request returns 200
- **THEN** all three fields are empty and "Password changed." shows
