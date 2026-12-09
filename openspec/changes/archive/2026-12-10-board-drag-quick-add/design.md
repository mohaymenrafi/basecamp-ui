# Design

## Context

The board cache is `["projects", id, "tasks", "board"]` as `Page<TaskListItem>` (`{ items, pagination }`). The column `select` re-renders only changed columns. PRD 14.3 gives the optimistic recipe. Owner decision: build the optimized version directly (PERF-25 `DragOverlay`).

## Goals / Non-Goals

**Goals:**
- One reusable optimistic `useUpdateTask` for the board, the drawer and the card menu.
- 60 fps drag with 100 cards.

**Non-Goals:**
- Reordering inside a column (no order field).
- The "Move to" menu (`board-card-actions`).

## Decisions

### 1. dnd-kit setup
Use `@dnd-kit/core` with `DndContext`, `useDraggable` per card wrapper, `useDroppable` per column, and `DragOverlay` rendering a plain `TaskCardView` (not the memoized connected card). Sensors: `PointerSensor` with `activationConstraint: { distance: 6 }` (so that a click still opens the task), `TouchSensor` with `{ delay: 180, tolerance: 6 }`, and `KeyboardSensor`. Alternative: the newer `@dnd-kit/react`. Rejected for now: `@dnd-kit/core` is stable and documented. Check the installed version's docs.

Lanes scroll on their own (`board-display` decision 5), so render `DragOverlay` once at the board root, outside the lanes, where no lane scroll area can clip it. Limit auto-scroll to the board area's horizontal axis (through the `autoScroll` options, for example a zero vertical threshold or a `canScroll` that accepts only the board area; check the installed version's API). A drop anywhere in a lane works, because a lane has no order (FR-BOARD-05), and scrolling a lane under the pointer would only move its cards away from the user.

### 2. Keep cards cheap during drag
The draggable wrapper uses `useDraggable` but does not apply transforms to the original card. Only the overlay moves (PERF-25). While it is dragged, the original card becomes the ghost slot from `docs/design-system.md` 12.1: a `data-dragging` attribute gives it a 1 px dashed `line-strong` outline, a transparent background and `visibility: hidden` on its children. It keeps its size, shows where the card came from, and re-renders no children. Use `collisionDetection: pointerWithin`, with `rectIntersection` as the fallback for keyboard.

### 3. Optimistic update (`features/tasks/cache.ts`)
`patchTaskInCaches(qc, projectId, taskId, patch)` updates the board list item and `["projects", id, "tasks", taskId]` if cached. `useUpdateTask` follows PRD 14.3:
- `onMutate`: cancel the board and detail queries, snapshot both, apply the patch with `updatedAt: now` so that the card goes to the top.
- `onError`: restore the snapshots, then toast. The caller passes the message; the default is the PRD drag copy.
- `onSuccess`: merge the server task into both caches. The `PATCH` response is a `Task` without `subtaskCount` and `subtasks`, so the merge keeps those fields from the cache (`replaceTask` spreads the cached item first, then the server task). No board invalidation.

The mutation sets `meta.handlesErrors: true` for 5xx and network errors, but lets the global handler take 403 (permission copy plus role refresh).

### 4. Quick add
`QuickAdd` per column is a small uncontrolled form (`useRef` on the input) to avoid a re-render per keystroke in the column. `useCreateTask`: `onMutate` inserts a temp task `{ id: "temp-" + uuid, pending: true, subtaskCount: { total: 0, done: 0 } }` at the top of the board cache. `onSuccess` replaces the temp item with the server task plus `subtaskCount: { total: 0, done: 0 }` (the create response has no count) and invalidates list queries (`["projects", id, "tasks", "list"]`). `onError` removes the temp item and toasts. A pending card is not draggable and not clickable.

### 5. Motion and visuals (emil-design-eng; `docs/design-system.md` sections 9.2 and 12.1)
- **Pickup.** The overlay renders `TaskCardView` with `scale(1.02) rotate(1deg)` and `shadow-lift`, reached in 120 ms with `--ease-out`, and `cursor: grabbing`. It is spatial feedback that the card is "in hand". Under reduced motion: the shadow only, no scale or tilt.
- **Drop.** dnd-kit `dropAnimation` with 180 ms and `--ease-out` for pointer drops. It is `null` for keyboard drops and under reduced motion (keyboard actions are never animated).
- **Drop target.** The hovered lane gets a `primary` 7 % tint and a 1 px `primary` 45 % inset ring. No dashed outline (dashed means an empty slot) and no layout change.
- **Quick add.** "+ Add task" is a 32 px ghost row after the lane's card list: right after the last card in a short lane, pinned at the bottom of a lane that scrolls (`board-display` decision 5). It has a 14 px `Plus` icon and `small` text in `ink-muted`, full width, `ink` on hover. The input that replaces it has the shape of a blank card (card padding, `rounded-lg`, 76 px min height) with a `line-strong` border, so it reads as "a card being written". Placeholder: "Task title". It appears with no animation, where the row was. New tasks appear at the top of the lane (FR-BOARD-02). If the list is scrolled away from the top when Enter creates a task, it jumps to the top with no smooth scroll (the action came from the keyboard), so the new card is visible. The input stays open in its place.
- **Pending card.** 60 % opacity, `aria-busy="true"`, not draggable, not focusable.

### 6. Accessibility
Use dnd-kit `accessibility.announcements` with PRD-style copy ("Picked up Fix login.", "Fix login is over Done.", "Fix login moved to Done.", "Move cancelled.") and `screenReaderInstructions` ("Press Space to pick up a task. Use the arrow keys to move it between columns. Press Space to drop it, or Escape to cancel.").

## Risks / Trade-offs

- [Touch delay feels slow on mobile] → 180 ms is a common value. Tune it during the mobile check in `responsive-layout`.
- [Temp ids leak into the URL if the user clicks a pending card] → Pending cards are inert.
- [Socket echo of your own change] → RT-04: the server skips the sender through `X-Socket-Id`, so no double update.
