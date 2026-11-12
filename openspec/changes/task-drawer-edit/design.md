# Design

## Context

`useUpdateTask` and the cache helpers come from `board-drag-quick-add`. nuqs `task` comes from `board-display`. The shadcn `Sheet` (Radix Dialog) gives focus trap, Escape and outside click.

## Goals / Non-Goals

**Goals:**
- Instant open from cache. Edits that never lose text.
- One drawer component that the board and the list view share.

**Non-Goals:**
- Create mode and delete, copy link, conflict notice, lazy loading, subtasks.

## Decisions

### 1. Drawer state lives in the URL
`TaskDrawer` reads `task` with nuqs. `open = task !== null`. Closing calls `setTask(null)` with `history: "push"`, so that Back closes and reopens naturally. Focus return: the board records `document.activeElement` when a card opens the task, and the Sheet's `onCloseAutoFocus` focuses it (Radix does this for its trigger, but cards are not Radix triggers).

### 2. Instant data
`taskDetailOptions(projectId, taskId)` returns `TaskDetail` and sets `initialData: () => findInBoardCache(...)`. The board item is a `TaskListItem` with no `subtasks`, so `initialDataUpdatedAt` is `0`: the drawer renders the board fields at once and always fetches the detail one time in the background. Parts that need `subtasks` (from `subtasks`) wait for that field and show their own skeleton. A 404 in the detail query → `setTask(null)`, toast, and `removeTask` from the board cache.

### 3. Field components
Each field is its own component that subscribes to the detail query with a `select` for its value (`rerender-derived-state`). Typing in the description then does not re-render the title or the selects. Use the composition pattern: `<TaskDrawer.Header/>`, `<TaskDrawer.Fields/>`, `<TaskDrawer.Description/>`, `<TaskDrawer.Footer/>`. Later changes add `<TaskDrawer.Subtasks/>` and footer actions without boolean props (vercel-composition-patterns).

### 4. Title editing
A `<button>` showing the title switches to a one-row `<textarea>` on click or Enter. The textarea grows with the text (`field-sizing: content`, with the fallback from decision 5), and Enter saves instead of adding a line, so a long title that wraps edits in place. The button and the textarea share the exact font, line height and padding, so switching modes moves nothing. Escape on the field calls `event.stopPropagation()` before resetting, so that the Sheet does not close (PRD: Escape cancels the edit). Blur saves only when the value changed and is valid.

### 5. Description autosave (`useAutosave`)
Local state holds the text. A 1-second debounce and blur both call `save(text)`. The save mutation is not optimistic in the list sense (PRD 14.3): on success it merges the server task into both caches with `replaceTask`, which keeps the cached `subtaskCount` and `subtasks`. Status machine: `idle → saving → saved | error`. "Retry" re-sends the latest local text. A pending save flushes on drawer close, so that text is never lost. The status text sits in a fixed-width slot (PERF-31). The textarea uses CSS `field-sizing: content` with a JavaScript fallback for Safari if needed.

### 6. Visual design (`docs/design-system.md` sections 9.2, 10, 11 and 12.1)
- **Panel.** 480 px wide (full width under 768 px, from `responsive-layout`), `raised`, a 1 px `line` left border and `shadow-overlay`, over the `scrim-soft` backdrop so the board stays readable. It slides in over 260 ms with `--ease-drawer` and closes in 200 ms with `--ease-out`. Under reduced motion it fades only.
- **Selected card.** While the drawer shows a task, that card has the neutral `selected` state from `board-display`, so the user keeps their place. Focus returns to it on close.
- **Header.** A sticky 52 px row with a 1 px `line` bottom border: close (`X`, `icon-sm` ghost, `aria-label` "Close") on the left; the link and "more" buttons on the right (later changes fill them).
- **Title.** The `title` role (20/28, 600), `overflow-wrap: anywhere`. At rest it has a `fill-hover` background on hover, `rounded-md`, and 4 px × 6 px padding, which tells the user it can be edited without drawing a box. Edit mode looks the same plus the caret and the focus ring (decision 4).
- **Property rows.** 36 px rows: a 96 px label column (`small`, `ink-muted`) and an inline select (`sm`, 28 px). Inline selects have no border at rest, `fill-hover` on hover and `fill-selected` while open, like familiar issue trackers. Their value and chevron identify them as controls. The status select shows the status blaze before the name; the assignee select shows the 20 px avatar or the dashed circle.
- **Meta lines.** `caption`, `ink-muted`: "Created by rafi, 3 days ago" and "Updated 2 hours ago" on separate lines.
- **Description.** The label "Description" (`small` 600) with the save status at the right of the same row, in a fixed-width slot (PERF-31): "Saving…" and "Saved" in `caption` `ink-muted`; on failure, "Not saved." in `danger` and "Retry" as a `primary` text button. The textarea is a normal form control (`line-strong` border, `rounded-md`, 12 px padding, `body`, min 5 rows, grows with the text). The counter appears after 4500 characters under the textarea, right-aligned, in `caption` `tabular-nums` ("4501 / 5000"), and turns `danger` at 5000.

## Risks / Trade-offs

- [Blur fires when the drawer closes mid-edit] → The flush-on-close in decision 5 covers the description. The title blur saves before close.
- [`field-sizing` support] → Feature-detect, and fall back to a resize-on-input handler.
- [Remote updates overwrite the field being edited] → `board-live-feedback` adds the FR-TASK-11 guard. Until then, the field components keep local state while focused.
