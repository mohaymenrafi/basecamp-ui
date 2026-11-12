# Design

## Context

`MembersTable` exposes `RoleCell` and `ActionsCell` slots (`members-list-add`). `can()` takes `{ targetRole, targetUserId, currentUserId }`, where `targetUserId` is `member.user.id`.

## Goals / Non-Goals

**Goals:**
- Role rules that are visible, not mysterious.

**Non-Goals:**
- Ownership transfer (not in the API).

## Decisions

### 1. Cell logic
`RoleCell`: if `can(role, "member.updateRole", ctx)` → `RoleSelect`. Else if `can(role, "member.add")` (the viewer is a manager) and the target is the owner or self → a disabled `RoleSelect` in a `Tooltip` (PRD 12.1 rule 3 exception). Else → `RoleBadge`. The tooltip trigger wraps the disabled control in a focusable span so that keyboard users can read it.

### 2. Mutations
Both mutations build the URL with `member.user.id` (`PUT` and `DELETE /projects/:projectId/members/:userId`), never `member.id` (FR-MEM-08). `useUpdateMemberRole`: optimistic on the members key, invalidate on settled (PRD 14.3), and global error toasts. `useRemoveMember`: optimistic removal, on success invalidate members and `["projects", id, "tasks"]` (board and lists), toast. Both pass `meta.projectId` so that a 403 also refreshes the role (12.1 rule 4).

### 3. Visual design (`docs/design-system.md` sections 10.2 and 11)
- **Role select.** The inline select (`sm`, 28 px) from the drawer properties: no border at rest, `fill-hover` on hover, `fill-selected` while open, the value and a chevron to identify it.
- **Disabled role select.** The value stays in `ink-muted`, because it still tells the user who the owner is, with a 12 px `Lock` icon in place of the chevron. It sits inside a focusable `span` that triggers the tooltip, so keyboard users can read why it is disabled.
- **Remove.** A `sm` `danger-ghost` button with a 16 px `UserMinus` icon and the text "Remove", at the right end of the row. On fine pointers it shows on row hover and on focus within the row (`opacity` only, so it stays in the tab order). On touch devices it is always visible.
- **Confirm.** The shared `ConfirmDialog` with the PRD copy and the destructive button "Remove member".

## Risks / Trade-offs

- [Using `member.id` in the URL would return 404 "Member not found in this project"] → The mutation input type takes `userId`, not the member object, so the call site must pick `member.user.id`.
