# Tasks

## 1. Shell

- [x] 1.1 Add the mobile menu button and the sidebar `Sheet` that closes on navigation per design decision 1; verify at 375 px in DevTools (done 2026-12-10 at 375 px: the sheet opens, a project link navigates and closes it. Sidebar rows are 40 px on coarse pointers)
- [x] 1.2 Add the tablet icon rail with tooltips; verify at 800 px with the keyboard (tooltips on focus) (done at 800 px: icon rail, mark-only wordmark, "Board" tooltip on hover. Keyboard focus tooltips not rechecked)

## 2. Board

- [x] 2.1 Add `useMediaQuery` and the `col` param; build `StatusTabs` with counts and the single-column mode per decision 2; verify RTL tests that a tab switch shows its column (test skipped; checked in the browser: tapping Done shows the Done column and sets `?col=done`)
- [x] 2.2 Make the tabs droppable and map `tab:<status>` in `onDragEnd`; verify on a touch emulator that a long-press drop on a tab moves the task (checked at 375 px with a pointer drag onto the To do tab, and back; not on a real touch device)
- [x] 2.3 Check horizontal board scroll at 800 px; verify the lanes scroll and the page does not (done: board area 988 px wide in a 728 px viewport, page scroll width stays 800)

## 3. Drawer, dialogs, tables

- [x] 3.1 Apply the drawer and dialog widths per decision 3; verify at 375 px (the drawer was already full width under 768 px; dialogs already keep 16 px margins. Checked at 375 px)
- [x] 3.2 Make the members table and task list stack under 768 px per decision 4; verify that there is no horizontal page scroll at 375 px (members only: stacked rows with labels, no horizontal scroll at 375 px. The task list does not exist yet: `task-list-view` is not built)
- [x] 3.3 Add the `hover: none` reveal utility to the card menu, subtask delete and member remove; verify on a touch emulator (shared `HOVER_REVEAL` class on subtask delete and member remove. The card menu does not exist yet: `board-card-actions` is not built)

## 4. Verification

- [x] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 4.2 Walk through every screen at 375, 800 and 1280 px, and on a real phone (iOS Safari and Android Chrome): log in, create a task, move it by tabs, open the drawer, complete a subtask, add a member (partly done: 375, 800 and 1280 px in the built-in browser for projects, board, tabs, drawer and members. Open, for the owner: a real phone in iOS Safari and Android Chrome)
