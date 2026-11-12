# Tasks

## 1. Data layer

- [ ] 1.1 Pull the spec and check that `listProjects` returns `{ projects, pagination }` with `myRole` and `memberCount` (backend `ef713d7`); stop and report a difference
- [ ] 1.2 Create `features/projects/api.ts` and `queries.ts` with the `projectKeys` factory and list/detail options (list: `limit=100`, `toPage`); verify with MSW tests that the query string has `limit=100` and the result is `Page<ProjectListItem>`
- [ ] 1.3 Implement `useProjectRole(projectId)` per design decision 2; verify unit tests for cached detail, list fallback and undefined
- [ ] 1.4 Create `schemas.ts` and `useCreateProject` per design decision 3; verify MSW tests for 201 and 409

## 2. Project list page

- [ ] 2.1 Build `ProjectCard` per design decision 4, with "1 member" or "<n> members"; add the more-than-100 notice to the grid; verify RTL tests for badge text, member count, the notice with `hasNextPage: true`, link target and accessible name, and check a 100-character name and a 1000-character description with no spaces at 375 and 1440 px
- [ ] 2.2 Build `ProjectListPage` with the grid (max 1200 px), `QueryBoundary`, 6-card skeleton and the first-run empty state with ghost cards; verify RTL tests for loading, empty and error, and that the ghost cards are hidden from assistive technology
- [ ] 2.3 Add the thin route `src/app/(app)/projects/page.tsx` with metadata; verify `pnpm build`

## 3. Create dialog

- [ ] 3.1 Build `CreateProjectDialog` with validation, the 409 mapping, toast and navigation; verify RTL tests for both validation messages and 409
- [ ] 3.2 Add a placeholder `src/app/(app)/projects/[projectId]/board/page.tsx` so that the post-create navigation lands; verify manually

## 4. Sidebar

- [ ] 4.1 Fill the sidebar "Projects" section with the sorted list, project blazes, active state and the "New project" row; verify an RTL test of the order, and that a project keeps the same blaze color in the sidebar and on its card
- [ ] 4.2 Fill the "Project" section with Board, Members and Settings (guarded by `can`) on project routes only; verify RTL tests for owner, member and a non-project route

## 5. Verification

- [ ] 5.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 5.2 Against the local API: new user sees the empty state, creates a project, lands on the placeholder board, the sidebar shows it; a second user added to the project through the API (members UI comes later) sees it with the "Member" badge; run the design QA checklist (design system section 15)
