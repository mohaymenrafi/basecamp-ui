# Design

## Context

The shell slots come from `app-shell`. The state components and `can()` come from `setup-shared-ui`. `GET /projects` returns `{ projects: ProjectListItem[], pagination }` for every membership, with `myRole` and `memberCount`, newest `createdAt` first. It is paginated: default 20, max 100.

## Goals / Non-Goals

**Goals:**
- A home screen that a new user understands at once, with one obvious action.
- One query (`["projects"]`) that feeds both the grid and the sidebar.

**Non-Goals:**
- Rename and delete (`project-settings`). Search and sort (P2).

## Decisions

### 1. One list query, two views
`projectsQueryOptions` → `GET /projects?limit=100`, returned as `Page<ProjectListItem>` through `toPage(data, "projects")`. The grid and the sidebar both `useQuery` it, and TanStack Query dedupes the request. Sorting `items` by `updatedAt` happens in `select` (a stable function defined at module level, so the result is memoized). If `pagination.hasNextPage` is true, the grid shows "This list shows your 100 newest projects." below the cards (PRD 11.6). Paging and search for projects are P2.

### 2. `useProjectRole(projectId)`
It reads `["projects", projectId]` if that is cached, else it finds the project in `["projects"]`, else it fetches the single project. It returns `ProjectRole | undefined`, and `can()` returns false for undefined.

### 3. Create flow
`useCreateProject` with `meta.handlesErrors`. On success: `invalidateQueries(["projects"])`, `router.push("/projects/" + id + "/board")`, toast. Use `applyServerErrors` and map 409 to the Name field with the PRD copy. The dialog form resets when it closes.

### 4. Visual design (`docs/design-system.md` sections 4.2, 7.3, 10, 11 and 12.4)
- **Grid.** Max width 1200 px, left-aligned, 16 px gap; 1, 2 or 3 columns below 768 px, from 768 px and from 1024 px. Cards have a fixed 136 px height so that skeletons match (PERF-30).
- **Card.** `surface`, 1 px `line` border, `rounded-lg`, 16 px padding, a flex column. Top row: the project blaze (identity mark color from the project id) and the name in `heading`, one line, truncated. Description: `body`, `ink-muted`, 2-line clamp, `overflow-wrap: anywhere`; nothing when empty. Footer, pinned to the bottom: the role badge (Owner: `primary-subtle` with `primary` text; Admin and Member: neutral), the member count when present (14 px `Users` icon and the number in `caption`, `tabular-nums`), and "Updated 2 hours ago" (`caption`, `ink-muted`) at the right. These are separate elements, never a middle-dot string.
- **Card states.** Hover: the border turns `line-strong` (120 ms `ease`, border color only). No lift and no shadow (frontend-design: the hover-lift card kit is a template tell). Pressed: `scale(0.98)`. Focus: the pine ring. The whole card is one link whose accessible name is the project name.
- **First run.** With no projects, the page shows the shared `EmptyState` (`FolderPlus` icon, the PRD copy, a `md` primary "New project" button) and fills its `preview` slot with one row of ghost cards (1, 2 or 3 by width) at the real card size: 1 px dashed `line-strong` outlines with two `lane` bars each, `aria-hidden` (design system 12.4). The new user sees where their projects will appear, and has one action.
- **Dialog.** The design system dialog at 440 px. Title "New project". `md` fields with labels above; the Description textarea is 4 rows. Footer, right-aligned: "Cancel" (ghost), then "Create project" (primary, keeps its width while loading).
- **Sidebar projects.** Each row: the project blaze, 10 px gap, the name truncated, with a tooltip only when it is cut off. The current project uses the active row style from `app-shell`. The list ends with a "New project" row (`Plus` icon, `ink-muted` text, the same 32 px row), which matches the PRD 10.1 wireframe.

### 5. Thin route
`src/app/(app)/projects/page.tsx` renders `<ProjectListPage />` and `metadata.title = "Projects · Project Camp"`.

## Risks / Trade-offs

- [A user in more than 100 projects sees only the newest 100 by `createdAt`, sorted by `updatedAt`] → Acceptable for v1. The notice says so, and paging is P2.
- [The new board route does not exist until `board-display`] → Create navigates to a placeholder board page added in this change. `board-display` replaces it.
