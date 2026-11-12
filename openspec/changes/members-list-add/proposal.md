# Proposal

## Why

Projects are for teams. An owner must see who is in a project and add a registered user by email (UC-02). Without this, nobody can be assigned tasks and the real-time demo has no second user. This is the last P0 screen before the first public deploy.

## What Changes

- Add `/projects/[projectId]/members` with a members table: avatar and username, email, role, joined date, and an Actions column (filled in `members-manage`).
- Sort the members: owner first, then admins, then members, and by username inside each group. Mark the current user's row with "You".
- Add the "Add member" button, shown only if `can(role, "member.add")`. It opens a dialog with Email and Role (Admin or Member, default Member). Results: 201 "Member added.", 404 "No account uses this email. Ask the person to register first.", 409 "This person is already a member."
- Never offer the role "Owner".
- Add loading, error and not found states (a 403 on the project shows not found, PRD 12.1 rule 5), and the document title "Members · <Project> · Project Camp".

PRD IDs covered: UC-02, FR-MEM-01 to FR-MEM-04, FR-MEM-07, 11.12, 14.3 (add member), 16.2 (member form), E2E-03 behavior.

Backend dependencies: BE-02, BE-04 (populated users with `id`, `username`, `fullname`, `email`, `avatar`). Both done at backend commit `ef713d7`. The list is not paginated.

Changes that must be applied before this one: `board-display` (members data layer), `projects-list-create`.

**After this change: P0 is complete. Deploy to production.**

## Capabilities

### New Capabilities
- `project-members`: Seeing who is in a project, with roles, and adding registered users by email.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/app/(app)/projects/[projectId]/members/page.tsx`, `src/features/members/components/{members-page,members-table,add-member-dialog,role-badge}.tsx`, `src/features/members/{mutations,schemas}.ts`.
