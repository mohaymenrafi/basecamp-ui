# permissions Specification

## Purpose
Defines which project role may do which action in the web UI, so that controls appear only for users who can use them. The backend still makes the final decision.

## Requirements

### Requirement: Permission matrix
The web app SHALL decide every permission with one function `can(role, action, ctx?)` that follows this matrix. Owner may do every action. Admin may do every action except `project.update` and `project.delete`. Member may do `project.view`, `member.view`, `task.view`, `task.create`, `task.update`, and all `subtask.*` actions, and nothing else.

#### Scenario: Member cannot delete a task
- **WHEN** `can("member", "task.delete")` is called
- **THEN** it returns false

#### Scenario: Admin can add members
- **WHEN** `can("admin", "member.add")` is called
- **THEN** it returns true

#### Scenario: Admin cannot delete the project
- **WHEN** `can("admin", "project.delete")` is called
- **THEN** it returns false

### Requirement: Unknown role gets nothing
`can` SHALL return false for every action when the role is undefined.

#### Scenario: Role not loaded yet
- **WHEN** `can(undefined, "task.view")` is called
- **THEN** it returns false

### Requirement: Owner and self conditions
`member.updateRole` and `member.remove` SHALL return false when the target member is the owner or is the current user, even for an owner or admin. `member.add` SHALL return false when the new role is `owner`.

#### Scenario: Cannot change the owner's role
- **WHEN** an admin checks `member.updateRole` with `targetRole: "owner"`
- **THEN** the result is false

#### Scenario: Cannot remove yourself
- **WHEN** an owner checks `member.remove` with `targetUserId` equal to `currentUserId`
- **THEN** the result is false

#### Scenario: Cannot add an owner
- **WHEN** an owner checks `member.add` with `targetRole: "owner"`
- **THEN** the result is false

### Requirement: Hide controls the user cannot use
A control for an action the user cannot do SHALL be hidden. A disabled control with a tooltip SHALL be used only where a hidden control would confuse the user, for example the role select on the owner row.

#### Scenario: Member views a task
- **WHEN** a member opens a task
- **THEN** the "Delete task" control is not in the page
