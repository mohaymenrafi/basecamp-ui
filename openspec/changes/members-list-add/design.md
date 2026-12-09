# Design

## Context

`memberKeys` and `membersOptions` exist from `board-display`. `can()`, `UserAvatar`, `ConfirmDialog` and the state components come from `setup-shared-ui`.

## Goals / Non-Goals

**Goals:**
- A table that later changes (role select, remove) extend in place.

**Non-Goals:**
- Change role and remove (`members-manage`). Stacked mobile rows (`responsive-layout`).

## Decisions

### 1. Sort in `select`
`selectSortedMembers` is defined at module level: rank by role (`owner` 0, `admin` 1, `member` 2), then `localeCompare` on username.

### 2. Add flow
`useAddMember` with `meta.handlesErrors`. On 201 it invalidates the members key, closes the dialog and toasts. On 404 and 409 it sets a form error with the PRD copy, using the status, not the message. `realtime-p1-events` later also invalidates on `member:added` for other viewers.

### 3. Table as composition
`MembersTable` renders rows through `MemberRow`, which has `RoleCell` and `ActionsCell` slots. `members-manage` replaces the cell contents without touching the table (vercel-composition-patterns).

### 4. Visual design (`docs/design-system.md` sections 7.3 and 11)
- **Table.** The one table style from the design system, shared with the task list: `surface`, 1 px `line` border, `rounded-lg`, max width 1200 px. A 36 px header row in `caption`, `ink-muted`, sentence case; 48 px body rows with 1 px `line` dividers and 16 px cell padding.
- **Member cell.** A 28 px avatar, 10 px gap, the username (`body` 600, truncated), and for the current user a neutral "You" badge 8 px after it.
- **Email.** `body` in `ink-muted`, truncated, with the full address in a tooltip only when it is cut off.
- **Role.** Badges: Owner uses `primary-subtle` with `primary` text; Admin and Member use the neutral badge (`fill-selected`, `ink-muted` text).
- **Joined.** From `member.createdAt` (PRD 1.4.4: `Member` has `projectId`, `userId`, `createdAt`, `updatedAt`, no `joinedAt`). An absolute date ("Oct 7, 2026") in `small`, `ink-muted`.
- **Header action.** "Add member" is a `md` primary button with a `UserPlus` icon in the `PageHeader` actions. The dialog matches the create-project dialog (440 px, labels above, "Cancel" then "Add member").
- **Loading.** 4 skeleton rows at the 48 px row height.

## Risks / Trade-offs

- [`Member.id` is the membership id, not the user id] → Rows key on `member.id`. Anything that targets the user (the "You" label, `can()` context, role and remove URLs in `members-manage`) uses `member.user.id`.
