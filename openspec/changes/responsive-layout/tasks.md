# Tasks

## 1. Shell

- [ ] 1.1 Add the mobile menu button and the sidebar `Sheet` that closes on navigation per design decision 1; verify at 375 px in DevTools
- [ ] 1.2 Add the tablet icon rail with tooltips; verify at 800 px with the keyboard (tooltips on focus)

## 2. Board

- [ ] 2.1 Add `useMediaQuery` and the `col` param; build `StatusTabs` with counts and the single-column mode per decision 2; verify RTL tests that a tab switch shows its column
- [ ] 2.2 Make the tabs droppable and map `tab:<status>` in `onDragEnd`; verify on a touch emulator that a long-press drop on a tab moves the task
- [ ] 2.3 Check horizontal board scroll at 800 px; verify the lanes scroll and the page does not

## 3. Drawer, dialogs, tables

- [ ] 3.1 Apply the drawer and dialog widths per decision 3; verify at 375 px
- [ ] 3.2 Make the members table and task list stack under 768 px per decision 4; verify that there is no horizontal page scroll at 375 px
- [ ] 3.3 Add the `hover: none` reveal utility to the card menu, subtask delete and member remove; verify on a touch emulator

## 4. Verification

- [ ] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 4.2 Walk through every screen at 375, 800 and 1280 px, and on a real phone (iOS Safari and Android Chrome): log in, create a task, move it by tabs, open the drawer, complete a subtask, add a member
