# Proposal

## Why

Teams change. Owners and admins need to promote a member, demote an admin, and remove someone who left (UC-06). The rules about the owner and about yourself must be clear in the UI, because the backend rejects those actions with 403.

## What Changes

- In the members table, the Role cell becomes a select (Admin or Member) when `can(role, "member.updateRole", target)`. Otherwise it stays a badge. Users who can manage roles see a disabled select with a tooltip on the owner's row and on their own row.
- The Actions cell gets "Remove" when `can(role, "member.remove", target)`. It opens the confirm dialog "Remove <username> from <project>? They lose access at once."
- Role change and remove are optimistic, with revert and toast on error. A remove also refreshes the board, because the removed member's tasks are unassigned.

PRD IDs covered: UC-06, FR-MEM-05, FR-MEM-06, FR-MEM-07, 12.1 rule 3, 12.2 (`member.updateRole`, `member.remove` conditions), 14.3 (update role, remove member).

Backend dependencies: BE-04, BE-14 (remove member unassigns tasks). Both done at backend commit `ef713d7`. Role and remove URLs take the user id (`member.user.id`), not the membership id (FR-MEM-08). Admins can manage other admins and members; nobody can change or remove the owner, and nobody can change or remove themselves.

Changes that must be applied before this one: `members-list-add`.

## Capabilities

### New Capabilities
- `member-management`: Changing a member's role and removing members, within the owner and self rules.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/features/members/components/{role-select,remove-member-button}.tsx`.
- `features/members/mutations.ts` gains `useUpdateMemberRole` and `useRemoveMember`. The table's `RoleCell` and `ActionsCell` slots get content.
