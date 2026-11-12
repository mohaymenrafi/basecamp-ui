# Spec Delta

## Purpose

Defines how owners and admins of a Project Camp project change member roles and remove members, and how the UI shows the owner and self rules.

## ADDED Requirements

### Requirement: Change a role
For a target member whose role the user may change, the Role cell SHALL be a select with Admin and Member. A change SHALL show at once and send `PUT /projects/:projectId/members/:userId` with the new role, where `:userId` is `member.user.id`, not the membership `member.id`. On failure the old role SHALL return and an error toast SHALL show. For users who may not change roles, the Role cell SHALL be a badge.

#### Scenario: Promote a member
- **WHEN** the owner changes amy's role from Member to Admin
- **THEN** the select shows Admin at once and the request is sent

#### Scenario: Member viewer
- **WHEN** a member opens the members page
- **THEN** every Role cell is a badge

### Requirement: Owner and self rows
For a user who may manage roles, the owner's row and the user's own row SHALL show a disabled role select with a tooltip: "The owner role cannot change." on the owner's row and "You cannot change your own role." on the user's row. These rows SHALL NOT show "Remove". The role "Owner" SHALL NOT be offered.

#### Scenario: Admin looks at the owner row
- **WHEN** an admin focuses the disabled select on the owner's row
- **THEN** the tooltip "The owner role cannot change." shows and there is no "Remove" action

### Requirement: Remove a member
For a target the user may remove, the Actions cell SHALL show "Remove". It SHALL open a confirm dialog: "Remove <username> from <project>? They lose access at once." Confirming SHALL remove the row at once and send `DELETE /projects/:projectId/members/:userId` with `member.user.id`. On success the toast "Member removed." SHALL show and the board data SHALL refresh. On failure the row SHALL return and an error toast SHALL show.

#### Scenario: Remove
- **WHEN** the owner removes cat from "Alpha"
- **THEN** the dialog reads "Remove cat from Alpha? They lose access at once.", and after confirming, cat's row is gone and "Member removed." shows

#### Scenario: Remove fails
- **WHEN** the remove request returns 403
- **THEN** cat's row comes back and "You do not have permission to do this." shows
