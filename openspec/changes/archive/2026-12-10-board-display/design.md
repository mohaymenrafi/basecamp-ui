# Design

## Context

D-03: the board loads one query with 100 tasks, and socket events update that cache. The PRD 18.1.6 INP rules apply from the start. Optimized versions are built directly (owner decision), so PERF-20 and the column `select` structure come in now.

## Goals / Non-Goals

**Goals:**
- A board that renders 100 cards fast and re-renders narrowly.
- A layout that later changes (filters, drag, quick add, highlight) extend without restructuring.

**Non-Goals:**
- Drag, filters, quick add, drawer, real-time.

## Decisions

### 1. Data and keys
`taskKeys.board(projectId) = ["projects", projectId, "tasks", "board"]` and `memberKeys.list(projectId) = ["projects", projectId, "members"]`. `fetchBoardTasks` matches PRD 13.5. `BoardPage` calls the three `useQuery`s at the top of one component, which gives parallel requests (vercel-react-best-practices `async-parallel`). There is no nested component that starts its own query after the parent resolves.

### 2. Column subscriptions
Each `Column` calls `useQuery({ ...boardOptions, select: selectColumn(status) })`. `selectColumn` is memoized per status at module level, filters by status and sorts by `updatedAt` desc. TanStack Query's structural sharing means a column re-renders only when its own slice changes. This puts PERF-21 (P1) in now at almost no cost, and it makes PERF-20 effective.

### 3. `TaskCard`
`memo(TaskCard)` with primitive props or stable objects: `task` (a stable reference from structural sharing), `onOpen` (a stable callback from `useCallback` in Board, using nuqs `setTask`). The card is a `<button>` (or a link with `href="?task=id"` and a client handler), so that it works with the keyboard and the middle-click "open in new tab" pattern. Use a link with `scroll={false}`.

### 4. No assignee adapter
The API returns `assignedTo` as a populated `UserSummary` or `null`, and removing a member unassigns their tasks (BE-05, BE-14 done). `fetchBoardTasks` only unwraps with `toPage(data, "tasks")`. The avatar shows `assignedTo.avatar.url` if set, else the initials of `fullname` or `username` (PRD 7.4 rule 2). One shared `UserAvatar` component (from `setup-shared-ui` or added here) does this for cards, the drawer and the members table.

### 5. Visual design (`docs/design-system.md` sections 7.3, 10, 11 and 12.1; the board is the bold element)
- **Lane grid.** `grid-template-columns: repeat(4, minmax(232px, 1fr))` with 12 px gaps and a board max width of 1412 px. All four lanes fit with no horizontal scroll from a 1280 px window. Fixed 296 px lanes would scroll even at 1440 px, where the content area is only 1144 px wide. Below 1280 px, only the board area scrolls sideways (thin scrollbar), never the page.
- **Lanes scroll on their own (owner decision).** Each lane scrolls its own cards, like Trello, Linear and GitHub Projects. Column lengths are very uneven (Done grows the longest), and a whole-board scroll would push the short, active columns out of view while the user digs through a long one. The board area fills the rest of the main column (`flex-1 min-h-0`) and scrolls only sideways, below 1280 px. The page never scrolls.
- **Lane anatomy.** A `lane` surface with `rounded-3xl` and 4 px padding, as tall as the board area, laid out as a flex column: the 32 px header (it never scrolls), the card list, then the "+ Add task" row (added in `board-drag-quick-add`). The list grows with its cards and scrolls when they do not fit (`flex: 0 1 auto`, `min-height: 0`, `overflow-y: auto`). So in a short lane the add row sits right after the last card, and in a long lane it stays pinned at the bottom. The empty space below stays part of the lane, so every lane is a full-height drop target.
- **Card list.** 4 px inner padding (cards sit 8 px from the lane edge, and focus rings fit inside the scroll area) and 8 px between cards. A thin scrollbar with `scrollbar-gutter: stable`, so cards keep their width when a lane starts to scroll. `overscroll-behavior: contain`, so scrolling a lane never scrolls or bounces the page. Keep the browser's default scroll anchoring: a card that arrives above the visible part of a scrolled lane does not push the visible cards.
- **Edge shadows.** When a lane has more cards above or below its visible part, a soft 8 px shadow shows under the header or above the add row. Two 1 px sentinel elements at the ends of the list and one `IntersectionObserver` per lane set `data-more-above` and `data-more-below` on the lane, and CSS draws the shadows. No scroll listeners.
- **Lane header.** A 32 px row: the status lamp (a 10 px round dot), the name (`body` 600) and the count (`body` 400, `ink-muted`, `tabular-nums`, `min-w-6`). The lamp says the status once: no colored top bar.
- **Card.** A white key: `raised`, `shadow-card`, no border, `rounded-xl`, 10 px × 12 px padding, min height 76 px, 10 px between title and footer. Title: `body` in `ink`, 2-line clamp, `overflow-wrap: anywhere`, so a pasted URL cannot break the card. Footer: a left slot for subtask progress (filled by `subtasks`) and, on the right, the 24 px avatar or the dashed unassigned circle. States follow design system 10.2: hover a slightly deeper shadow, press `translateY(1px)` (pointer only), green focus ring. The card accepts a `selected` state that `task-drawer-edit` sets for the open task (neutral: `ink-muted` 2 px edge and an `ink` 3 % fill).
- **Skeleton.** 4 lanes × 3 cards with the same lane grid and card min height (PERF-30).
- **100-task notice.** An info `Notice` above the lanes with a link to the list view, rendered only with the data (PERF-34).
- **Empty project.** In Backlog, where the first card would go, a dashed `line-strong` slot at card size holds "No tasks yet. Add the first task." in `small`, `ink-muted` (design system principle 3: a dashed outline is a place for something).
- **Page header.** The project name in `title`. "New task" is a `md` primary button with a `Plus` icon.

### 6. Routes
`[projectId]/page.tsx` calls `redirect(`/projects/${projectId}/board`)`. It awaits `params`, because Next.js 16 params are async. `board/page.tsx` renders `<BoardPage />` under `<Suspense>`, because the board reads search params through nuqs (`cacheComponents`).

### 7. Search params
`features/board/search-params.ts` declares the nuqs parser `task` (string, nullable). Filters add `q` and `assignee` later.

## Risks / Trade-offs

- [`select` runs on every cache update for 4 columns] → 100 items × 4 filters is trivial. Sorting runs per column only on change.
- [A link-based card inside a future dnd-kit draggable] → `board-drag-quick-add` puts the drag listeners on the card wrapper. A click without movement still opens the task.
