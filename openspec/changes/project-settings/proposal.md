# Proposal

## Why

Owners need to rename a project, fix its description, and delete it when it is done (UC-10). Deleting a project is the most destructive action in the app, so it needs a deliberate confirmation.

## What Changes

- Add `/projects/[projectId]/settings`, for the owner only. Other roles get the forbidden state.
- General section: a Name and Description form with "Save changes", which is disabled until a field changes. 409 shows "You already have a project with this name." Success shows "Changes saved."
- Danger zone: "Delete project". The confirm dialog asks the user to type the project name, and the delete button stays disabled until the text matches exactly. After delete: go to `/projects` with the toast "Project deleted."
- Add `useUpdateProject` and `useDeleteProject`, `PATCH` returns `{ project }` without `myRole` (BE-13, PRD 1.4.4), so the hook keeps the cached role.

PRD IDs covered: UC-10, 11.13, 14.3 (update project, delete project), 12.2 (`project.update`, `project.delete`).

Backend dependencies: BE-13 (response shape; the adapter handles both), BE-14 (delete cascades).

Changes that must be applied before this one: `projects-list-create`. P0 must be deployed.

## Capabilities

### New Capabilities
- `project-settings`: Renaming, describing and deleting a project, for its owner.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/app/(app)/projects/[projectId]/settings/page.tsx`, `src/features/projects/components/{settings-page,general-form,delete-project-dialog}.tsx`.
- `features/projects/mutations.ts` gains update and delete.
