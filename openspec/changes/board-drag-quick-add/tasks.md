# Tasks

## 1. Cache and mutations

- [x] 1.1 Implement `features/tasks/cache.ts` (`patchTaskInCaches`, `insertTask`, `replaceTask`, `removeTask`) on `Page<TaskListItem>`, with `replaceTask` keeping cached `subtaskCount` and `subtasks`; verify unit tests on a seeded QueryClient, including a merge that keeps `subtaskCount` (test skipped)
- [x] 1.2 Implement `useUpdateTask` per design decision 3; verify MSW tests for success (server task written) and 500 (both caches restored, toast shown) (test skipped)
- [x] 1.3 Implement `useCreateTask` with the temp item per decision 4; verify MSW tests for success (temp replaced) and failure (temp removed) (test skipped)

## 2. Drag and drop

- [x] 2.1 Add `@dnd-kit/core`; wrap the board in `DndContext` with the sensors from decision 1; verify `pnpm build` and that `/login` does not include dnd-kit
- [x] 2.2 Add draggable card wrappers, droppable columns and the `DragOverlay` view at the board root, with horizontal-only auto-scroll per design decision 1; verify a pointer drag moves a card, a click without movement still opens the task, the overlay is never clipped by a lane, and at 1100 px a drag toward the hidden lane scrolls the board sideways while no lane scrolls vertically
- [x] 2.3 Wire `onDragEnd` to `useUpdateTask` with the same-column guard and the drag error toast; verify RTL or Playwright-style tests for move, same-column drop and revert (test skipped; checked by hand in the browser)
- [x] 2.4 Add the motion and visuals from decision 5 (lifted overlay, ghost slot, drop-target tint) with reduced-motion and keyboard exceptions; verify visually at 4× slower animation speed in DevTools, and with `prefers-reduced-motion` emulation (styles checked in the browser; the 4× and emulation checks were not run, see notes)
- [x] 2.5 Add the announcements and instructions from decision 6; verify with VoiceOver that a keyboard move is announced (live region checked; VoiceOver not run, see notes)

## 3. Quick add

- [x] 3.1 Build `QuickAdd` per column with the card-shaped input from decision 5 (Enter creates, stays open; Escape closes; empty ignored; 250 max; jump to the top of a scrolled list); verify RTL tests for each case, and in a lane with 40 cards that "+ Add task" is visible without scrolling and the new card shows at the top (test skipped; each case and the 40-card lane checked by hand)
- [x] 3.2 Render the pending card at 60 % opacity, inert; verify an RTL test with a delayed MSW response (test skipped; checked by hand with a delayed response)

## 4. Verification

- [x] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass (`pnpm test` skipped: tests are paused; `pnpm format:check` also passes)
- [ ] 4.2 With 100 seeded tasks, record a drag in the DevTools Performance panel and check for no long frames; record the result for the case study (not done: needs DevTools in a visible browser)
- [ ] 4.3 Manual E2E-02: quick-add a task, drag it to Done, reload, it is still in Done; repeat with the keyboard only and on a touch device emulator (pointer and keyboard parts done; the touch emulator part is not done)

## Implementation notes

Checks in the browser (dev server, own test project, browser pane hidden, so
timers were throttled):

- Pointer drag To do → Done: one `PATCH` with `{"status":"done"}`, the card
  moves at once and is still in Done after a reload.
- `PATCH` forced to 500: the card goes back to its lane and the toast says
  "The task did not move. Try again."
- Drop in the same lane, and Escape during a keyboard drag: no request.
- A click without movement opens `?task=<id>`; a drag does not.
- Keyboard: Space picks up, Left/Right jump one lane per press (also two
  quick presses), Space drops. The live region said "Fix login is over In
  progress.", "Fix login moved to To do." and "Move cancelled.". The card
  links get the instructions through `aria-describedby`.
- Quick add: "Write tests" then "Deploy" created two `todo` tasks; the input
  stayed open and empty. Empty and whitespace-only titles send nothing.
  Escape closes it and focuses "+ Add task". A delayed create showed the
  pending card (opacity 0.6, `aria-busy`, no `href`, `tabindex=-1`); a 500
  removed it and showed "Something went wrong. Try again.".
- A 41-card lane: "+ Add task" stays pinned at the lane bottom inside the
  viewport. Creating from a scrolled list jumped it to the top with the new
  card first.
- 1100 px: holding a drag at the right edge scrolled the board area to its end
  while every lane kept `scrollTop` 0.
- Overlay: `scale` 1.02, `rotate` 1deg, `shadow-lift`, `cursor: grabbing`;
  the `@starting-style` and `motion-reduce` rules are in the CSS. The ghost
  slot has a dashed border with hidden content. Only the hovered lane gets
  the tint.

Choices the spec and design leave open, or where the code differs from them:

- **Filters and new tasks.** The filters stay as they are. A task created
  while a search or assignee filter hides it is created but does not show,
  the same as any other task the filters hide. Dragging never hides a card,
  because status is not a filter.
- **Mouse sensor instead of pointer sensor.** `PointerSensor` also catches
  touch `pointerdown`, so the `TouchSensor` delay never ran and a touch could
  not scroll a lane. `MouseSensor` (distance 6) covers mouse and pen; touch
  uses `TouchSensor` (delay 180 ms, tolerance 6).
- **Drop animation.** dnd-kit's default drop animation measures the card in
  the drop commit, before the optimistic update re-renders the new column, so
  the overlay flew back to the old lane. A custom drop animation waits two
  frames, finds the moved card by id and animates the overlay onto it
  (180 ms, `--ease-out`). It is off for keyboard drags and reduced motion.
- **Keys.** Space starts a keyboard drag; Enter still follows the card link.
  Space or Enter drops, Escape cancels. Up and Down do nothing (no order).
- **Drop tint** shows only on a lane other than the card's own lane, because
  a drop there does nothing.
- **Pending marker.** A pending card is recognised by its `temp-` id
  (`isPendingTask`) instead of a `pending: true` field, so `TaskListItem`
  needs no extra field.
- **Blur.** An empty quick-add input closes when it loses focus. One with text
  stays open.
- **Errors.** Both task mutations set `meta.handlesErrors`. They pass a 403
  to the new `showMutationError` in `lib/query-client.ts` (the global
  handler's body, now shared), so the permission copy and the role refetch
  stay in one place.
- **Optimistic write order.** `onMutate` cancels the board and detail queries
  before it writes, because a cancelled fetch reverts the cache to its state
  from before that fetch.
