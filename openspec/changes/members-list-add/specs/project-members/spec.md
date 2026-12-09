# Spec Delta

## Purpose

Defines the members page of a Project Camp project: who is in the project with which role, and how owners and admins add registered users by email.

## ADDED Requirements

### Requirement: Members table
`/projects/:projectId/members` SHALL show a table with the columns: avatar and username, email, role, joined date (from the membership `createdAt`; there is no `joinedAt`), and actions. Rows SHALL be sorted owner first, then admins, then members, and by username inside each group. The current user's row SHALL show the label "You".

#### Scenario: Order
- **WHEN** a project has the owner "zed", admins "bob" and "amy", and member "cat"
- **THEN** the rows read zed, amy, bob, cat

#### Scenario: Current user
- **WHEN** amy opens the members page
- **THEN** her row shows "You"

### Requirement: Add member
The "Add member" button SHALL show only when the user's role allows `member.add` (owner and admin). It SHALL open a dialog with Email (a valid email) and Role (Admin or Member, default Member). The role "Owner" SHALL NOT be offered in any role control.

#### Scenario: Member role cannot add
- **WHEN** a member opens the members page
- **THEN** there is no "Add member" button

#### Scenario: Role options
- **WHEN** an owner opens the add dialog
- **THEN** the Role control offers Admin and Member only, with Member selected

### Requirement: Add member results
On 201 the dialog SHALL close, the table SHALL refresh, and the toast "Member added." SHALL show. On 404 the dialog SHALL show "No account uses this email. Ask the person to register first." On 409 it SHALL show "This person is already a member."

#### Scenario: Add a registered user
- **WHEN** the owner adds `amy@example.com` as Member
- **THEN** amy appears in the table and "Member added." shows

#### Scenario: Unknown email
- **WHEN** the owner adds an email with no account
- **THEN** the dialog shows "No account uses this email. Ask the person to register first."

#### Scenario: Already a member
- **WHEN** the owner adds an existing member's email
- **THEN** the dialog shows "This person is already a member."

### Requirement: Members page states and title
The page SHALL show skeleton rows while loading, the standard error state on failure, and the not found state "This project does not exist or you do not have access." on 403 or 404 for the project. The document title SHALL be "Members · <Project> · Project Camp".

#### Scenario: Loading
- **WHEN** the members request takes 1 second
- **THEN** skeleton rows of the final row height show after 200 ms
