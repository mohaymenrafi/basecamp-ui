# Proposal

## Why

The project list is the home screen after login. It is where a new user creates a first project (UC-01) and where invited members find the projects they were added to (UC-02). The sidebar project list and project links also depend on this data. Without them, the shell has no navigation.

## What Changes

- Add `features/projects`: `api.ts`, `queries.ts` (`["projects"]`, `["projects", id]`), `mutations.ts` (create), `schemas.ts`.
- Add `/projects`: a responsive grid of project cards (name, description, role badge, member count when the API sends it, "Updated <relative time>"), a "New project" button, and loading (6 skeleton cards), empty and error states.
- Add the create-project dialog: Name (3–100) and Description (≤ 1000). On 201: close, invalidate, go to the new board, toast "Project created." On 409: field error.
- Fill the sidebar: the project list sorted by `updatedAt` (newest first), the "New project" action, and the project links (Board, Members, and Settings only when `can(role, "project.update")`) on project routes.
- Add the `useProjectRole(projectId)` hook that reads `myRole` for permission checks.

PRD IDs covered: UC-01 (create), FR-SHELL-01, FR-SHELL-02, 11.6, 11.7, 14.2 (project keys), 14.3 (create project), 12.1 rule 2, PERF-30.

Deferred: the "List" link (added by `task-list-view`), and prefetch on hover (PERF-17, `board-performance-p1`).

Backend dependencies: BE-02 (list and read for all memberships with `myRole`), BE-03 (`memberCount`), BE-07 (pagination), BE-10 (description max 1000 on create). All done at backend commit `ef713d7`.

PRD v1.4.0 notes: `GET /projects` is paginated (default 20, max 100) and returns `{ projects, pagination }`. The app requests `limit=100` and shows a notice when `pagination.hasNextPage` is true. The API sorts by `createdAt`; the app sorts by `updatedAt` on the client.

Changes that must be applied before this one: `app-shell`.

## Capabilities

### New Capabilities
- `project-list`: The home screen that lists every project the user belongs to, with role and recency.
- `project-create`: Creating a project from a dialog and landing on its board.
- `project-navigation`: The sidebar list of projects and the links inside the current project.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/features/projects/**`, `src/app/(app)/projects/page.tsx`.
- Sidebar slots from `app-shell` get real content.
