# Tasks

## 1. Data layer

- [x] 1.1 Pull the spec and check that `listProjects` returns `{ projects, pagination }` with `myRole` and `memberCount` (backend `ef713d7`); stop and report a difference (pulled from the local API at backend `343cc9e`, no diff; the spec and the live list response match. Two differences outside the list contract, reported: the live responses send `createdBy` as a populated user, the spec says a string id (not used here); and `GET /projects/:projectId` sends `{ project, role }`, while the spec said `{ project }` with `project.myRole`. Owner decision: keep the backend shape; `fetchProject` copies `role` into `Project.myRole`, and PRD 12.1 rule 2 and 13.4 now say so (PRD 1.4.3))
- [x] 1.2 Create `features/projects/api.ts` and `queries.ts` with the `projectKeys` factory and list/detail options (list: `limit=100`, `toPage`); verify with MSW tests that the query string has `limit=100` and the result is `Page<ProjectListItem>` (test skipped; in the browser the request is `GET /projects?limit=100`)
- [x] 1.3 Implement `useProjectRole(projectId)` per design decision 2; verify unit tests for cached detail, list fallback and undefined (test skipped; the list item seeds the detail query, so opening a project from the list sends no extra request. On a direct load the detail is fetched and its `role` is used, see 1.1)
- [x] 1.4 Create `schemas.ts` and `useCreateProject` per design decision 3; verify MSW tests for 201 and 409 (test skipped; 201 and 409 checked against the local API)

## 2. Project list page

- [x] 2.1 Build `ProjectCard` per design decision 4, with "1 member" or "<n> members"; add the more-than-100 notice to the grid; verify RTL tests for badge text, member count, the notice with `hasNextPage: true`, link target and accessible name, and check a 100-character name and a 1000-character description with no spaces at 375 and 1440 px (test skipped; in the browser at 1440 px and with a 375 px content column: 136 px cards, name truncated, description clamped to 2 lines, no overflow; "2 members" wrapped at 375 px and is now `whitespace-nowrap`. The notice was not seen: no account has more than 100 projects)
- [x] 2.2 Build `ProjectListPage` with the grid (max 1200 px), `QueryBoundary`, 6-card skeleton and the first-run empty state with ghost cards; verify RTL tests for loading, empty and error, and that the ghost cards are hidden from assistive technology (test skipped; the empty state with ghost cards checked in the browser for a new user, the ghost grid has `aria-hidden`)
- [x] 2.3 Add the thin route `src/app/(app)/projects/page.tsx` with metadata; verify `pnpm build`

## 3. Create dialog

- [x] 3.1 Build `CreateProjectDialog` with validation, the 409 mapping, toast and navigation; verify RTL tests for both validation messages and 409 (test skipped; in the browser: "ab" shows "Use 3 to 100 characters." with no request, 409 shows the PRD copy on Name and keeps the dialog open, 201 closes it, lands on the board and shows "Project created."; Escape returns focus to the button that opened it and the form is empty when it opens again)
- [x] 3.2 Add a placeholder `src/app/(app)/projects/[projectId]/board/page.tsx` so that the post-create navigation lands; verify manually

## 4. Sidebar

- [x] 4.1 Fill the sidebar "Projects" section with the sorted list, project blazes, active state and the "New project" row; verify an RTL test of the order, and that a project keeps the same blaze color in the sidebar and on its card (test skipped; in the browser the newest `updatedAt` is first, the blaze colors match the cards, and a cut-off name shows a tooltip. Rows link to the board and are active on every page of the project. The sidebar reads the URL inside `Suspense`, because `useParams` and `usePathname` suspend on dynamic project routes under Cache Components)
- [x] 4.2 Fill the "Project" section with Board, Members and Settings (guarded by `can`) on project routes only; verify RTL tests for owner, member and a non-project route (test skipped; in the browser, opened from the list: owner sees Board, Members and Settings, member sees Board and Members, `/projects` shows no section. A direct load of a project URL also shows Settings to the owner)

## 5. Verification

- [x] 5.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass (lint, typecheck, format check and build pass; tests skipped: tests are paused)
- [ ] 5.2 Against the local API: new user sees the empty state, creates a project, lands on the placeholder board, the sidebar shows it; a second user added to the project through the API (members UI comes later) sees it with the "Member" badge; run the design QA checklist (design system section 15) (open: the flow passes: a new user sees the empty state, creates "Alpha", lands on the board with the toast, and the sidebar shows it; a second user added through the API sees it with "Member" and "2 members". QA done: tokens scan, 1440 px and a 375 px content column, content stress, keyboard (tab order, focus ring, Escape, focus return). Not done: the loading state on a slow network, the error state, 200 % zoom, reduced motion, `pnpm check:contrast`, and the PR screenshots)
