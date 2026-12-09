# Design

## Context

The drawer has compound parts (`task-drawer-edit`). Its detail query returns `TaskDetail` with `subtasks` (oldest first) and `subtaskCount`. The task cache helpers can patch `subtaskCount`. All roles may do every subtask action, but the UI still calls `can()` (PRD 7.1 rule 6).

## Goals / Non-Goals

**Goals:**
- Fast, keyboard-friendly checklist editing with no confirm friction.
- `subtaskCount` always consistent between the drawer and the card.

**Non-Goals:**
- Bulk delete (P2). Real-time subtask events (`realtime-p1-events`).

## Decisions

### 1. Optimistic mutations with count sync
Each mutation follows the PRD 14.3 recipe on the task detail key: it patches `subtasks` in `["projects", id, "tasks", taskId]`, and patches `subtaskCount` there and on the board item (`adjustSubtaskCount(qc, projectId, taskId, deltaTotal, deltaDone)`). On error, both snapshots are restored. On success, the server subtask replaces the temp or optimistic one. There is no separate subtask query (D-19), so there is only one list to keep right.

### 2. Undo
Delete is optimistic. The toast (sonner, 5 seconds, `action: { label: "Undo" }`) keeps the deleted subtask. "Undo" calls create with `{ title, isCompleted }`. The new subtask has a new id and `createdAt`, so it sorts to the end. That is acceptable and matches PRD FR-SUB-05 ("creates the subtask again").

### 3. Row component
`SubtaskRow` is memoized. The checkbox is a shadcn `Checkbox` (Radix, keyboard Space). The title button turns into an input like the task title (Escape stops propagation). The delete `X` button uses `opacity-0 group-hover:opacity-100 focus-visible:opacity-100`, so it stays in the tab order (NFR-07).

### 4. Visual design (`docs/design-system.md` sections 9.2, 10 and 11)
- **Section header.** "Subtasks" (`small` 600) and the count in `ink-muted`, `tabular-nums`, with a 64 × 2 px progress bar next to it: a `line` track and an `ink-muted` fill that turns `primary` at 100 %. The bar is decorative; the count carries the information.
- **Rows.** 32 px, `rounded-md`, `fill-hover` on hover. The checkbox (16 px, `rounded-sm`, `line-strong` inner edge) fills graphite when checked, and the check draws in 150 ms with `--ease-out` (an occasional action, so a short animation is welcome; instant under reduced motion). A completed title turns `ink-muted` with a line-through. Titles wrap with `overflow-wrap: anywhere`.
- **Delete.** An `icon-sm` ghost `X` button at the right of the row (`aria-label` "Delete subtask <title>"). It uses `opacity-0 group-hover:opacity-100 group-focus-within:opacity-100`, so it stays in the tab order, and it is always visible on touch devices.
- **Add row.** "+ Add subtask" is a 32 px ghost row in `ink-muted`. When open, the input sits in the same row after a 16 px dashed `line-strong` square where the checkbox will be (design system principle 3), as a `sm` input (a well, design system 11).
- **Card progress.** In the card footer, left of the avatar: a 14 px `ListChecks` icon, "2/5" in `caption` `tabular-nums` `ink-muted`, and a 32 × 2 px bar with the same fill rule as the drawer (`signal` green only at 100 %).

## Risks / Trade-offs

- [The detail refetch after open can overwrite an optimistic subtask change] → Mutations call `cancelQueries` on the detail key in `onMutate` (PRD 14.3 step 1).
- [Rapid toggles race] → Each toggle cancels in-flight queries first, and the last server response wins. Acceptable.
