# Tasks

## 1. Cache and mutations

- [ ] 1.1 Implement `features/tasks/cache.ts` (`patchTaskInCaches`, `insertTask`, `replaceTask`, `removeTask`) on `Page<TaskListItem>`, with `replaceTask` keeping cached `subtaskCount` and `subtasks`; verify unit tests on a seeded QueryClient, including a merge that keeps `subtaskCount`
- [ ] 1.2 Implement `useUpdateTask` per design decision 3; verify MSW tests for success (server task written) and 500 (both caches restored, toast shown)
- [ ] 1.3 Implement `useCreateTask` with the temp item per decision 4; verify MSW tests for success (temp replaced) and failure (temp removed)

## 2. Drag and drop

- [ ] 2.1 Add `@dnd-kit/core`; wrap the board in `DndContext` with the sensors from decision 1; verify `pnpm build` and that `/login` does not include dnd-kit
- [ ] 2.2 Add draggable card wrappers, droppable columns and the `DragOverlay` view at the board root, with horizontal-only auto-scroll per design decision 1; verify a pointer drag moves a card, a click without movement still opens the task, the overlay is never clipped by a lane, and at 1100 px a drag toward the hidden lane scrolls the board sideways while no lane scrolls vertically
- [ ] 2.3 Wire `onDragEnd` to `useUpdateTask` with the same-column guard and the drag error toast; verify RTL or Playwright-style tests for move, same-column drop and revert
- [ ] 2.4 Add the motion and visuals from decision 5 (lifted overlay, ghost slot, drop-target tint) with reduced-motion and keyboard exceptions; verify visually at 4× slower animation speed in DevTools, and with `prefers-reduced-motion` emulation
- [ ] 2.5 Add the announcements and instructions from decision 6; verify with VoiceOver that a keyboard move is announced

## 3. Quick add

- [ ] 3.1 Build `QuickAdd` per column with the card-shaped input from decision 5 (Enter creates, stays open; Escape closes; empty ignored; 250 max; jump to the top of a scrolled list); verify RTL tests for each case, and in a lane with 40 cards that "+ Add task" is visible without scrolling and the new card shows at the top
- [ ] 3.2 Render the pending card at 60 % opacity, inert; verify an RTL test with a delayed MSW response

## 4. Verification

- [ ] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 4.2 With 100 seeded tasks, record a drag in the DevTools Performance panel and check for no long frames; record the result for the case study
- [ ] 4.3 Manual E2E-02: quick-add a task, drag it to Done, reload, it is still in Done; repeat with the keyboard only and on a touch device emulator
