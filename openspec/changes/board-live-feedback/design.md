# Design

## Context

`realtime-task-events` exposes `onRemoteTaskChange` listeners with `{ type, task, actor }`. Own changes never arrive (RT-04), so every event is remote.

## Goals / Non-Goals

**Goals:**
- Noticeable but calm feedback. The glide, the glow and the actor's avatar are the board's one "alive" moment.
- Zero work in the event path beyond setting flags (PERF-24).

**Non-Goals:**
- Presence avatars (P2).

## Decisions

### 1. Highlight store
`highlight-store.ts` is a `Map<taskId, { expiresAt, actor }>` with per-id subscribers. `TaskCard` reads `useSyncExternalStore(subscribe(id), () => getHighlight(id))`, so only that card re-renders. The listener schedules `mark(id, actor)` in `requestAnimationFrame` (after paint), and a timeout clears it after 2 seconds.

### 2. Highlight visual (`docs/design-system.md` 12.2; emil-design-eng, review-animations)
- **Glow.** `data-highlight` on the card turns on a `::after` layer (inset −1 px, inherited radius, a 2 px `primary` ring drawn with `box-shadow`, a `primary` 6 % background, `pointer-events: none`). Only that layer's opacity animates: 150 ms in, hold, 600 ms out, 2 s in total, with `--ease-out`. Animating the card's own `box-shadow` and `background-color` would repaint it on every frame; an opacity change on a layer does not (review-animations standard 7). Under reduced motion the layer shows at full opacity for 2 seconds, then disappears.
- **Who.** For the same 2 seconds, the card shows the actor's 18 px `UserAvatar` on its top-right corner (offset −7 px, a 2 px `surface` ring, z-index 1), fading in and out with the glow. It is `aria-hidden`, because the live region already announces the actor. Sighted users get the same information as screen-reader users: who changed what.

### 3. Announcer
`announcer.ts` keeps a queue. At most every 2 seconds it flushes: one item → its sentence; more than one → "<n> tasks changed". `LiveAnnouncer` renders a visually hidden `aria-live="polite"` region in the board. Sentences use the actor username and task title as text.

### 4. Conflict detection
The editable fields (title, description) keep `isEditing` (focused, or dirty with a pending save). The detail-cache subscription in each field compares the incoming server value with the value at edit start. If they differ while editing, the field keeps the local value and sets `conflict = serverValue`. `ConflictNotice` renders inline above the description (or under the title) as the caution `Notice` from `setup-shared-ui` (`caution-subtle` background, `ink` text, a `status-progress` icon) with "Show latest" as a `sm` outline button. Choosing it sets the local value to `conflict` and clears the edit state. Status and assignee selects are not "editing" fields, so they always update.

### 5. Remote changes glide (FLIP)
A card that jumps to another column is easy to miss and hard to follow. Remote changes animate from where the cards were (`docs/design-system.md` 12.2):

- **Measure first.** `Board` registers a `beforeRemoteTaskChange` listener (from `realtime-task-events`) that calls `captureRects(boardEl)`: it reads `getBoundingClientRect()` of every `[data-task-id]` card into a `Map<taskId, DOMRect>`. It runs synchronously before the cache write.
- **Play before paint.** Each `Column` runs `useFlip()` in a `useLayoutEffect`, after it re-renders and before the browser paints. For every card in the column with a captured rect, it computes the offset from the new rect. If it is more than 1 px, it runs `el.animate([{ transform: "translate(dx, dy)" }, { transform: "none" }], { duration: 240, easing })` with the `--ease-in-out` curve read once from the root style. A card with no captured rect (new) runs an opacity `0 → 1` and `scale(0.98 → 1)` over 200 ms with `--ease-out`. The capture is cleared in the next animation frame. WAAPI keeps the motion on the compositor with no library (emil-design-eng).
- **Lane changes fly.** Lanes scroll on their own (`board-display` decision 5), so a lane clips any card translated outside it. A card that changes lanes therefore flies in a flight layer. `Board` renders one `position: fixed; inset: 0; pointer-events: none` layer, `aria-hidden`, above the board and below the drawer, dialogs and menus. The capture stores each card's lane with its rect, so the destination column's layout effect knows which cards changed lanes. For such a card it clones the element (`cloneNode(true)`, with `id`s and `data-task-id` removed and the width fixed to its rect), places the clone at the old rect in the flight layer, and animates it to the new rect (240 ms, `--ease-in-out`, `transform` only). The real card stays `visibility: hidden` until the clone lands. Then the clone is removed, the card shows, and the glow starts.
- **When not to glide.** Changes apply instantly when a drag is active, when the tab is hidden, under reduced motion, and when more than 10 cards would move. A card flies only when its old and its new place are both visible in their lanes; otherwise it appears in place, with the arrival fade if its new place is visible. A new remote event for the same card, a drag start or a scroll of either lane ends a flight at once. The user's own changes never glide: they already know where the card went.
- **No layout shift.** The inverse transform is in place before the first paint after the change, so the card's visual position does not move in that frame. The Layout Instability spec counts a shift only when both the visual and the transform-indifferent position change in the same frame, so remote moves add no CLS (PERF-35). A flight adds none either: the clone is a new fixed-position element that moves by `transform` only, and the real card is a newly inserted node, which the spec does not count as a shift. Without this, every remote move would push the cards below it, and field CLS on the board would grow with team activity.
- **Why not View Transitions.** They snapshot every named element for one change, which grows with the 100 cards on a board, and they own the whole document during the transition. FLIP touches only the cards that moved.

## Risks / Trade-offs

- [Autosave sends the user's text after a remote change, overwriting the teammate] → Last write wins. The notice tells the user before they save. Acceptable for v1.
