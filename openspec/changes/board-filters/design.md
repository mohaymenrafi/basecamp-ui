# Design

## Context

`board-display` gives a per-column `select` on one board query. nuqs is set up in `<Providers>`. PERF-22 requires instant input and deferred filtering.

## Goals / Non-Goals

**Goals:**
- Typing never waits for the board (INP ≤ 200 ms with 100 cards at 4× CPU throttle).

**Non-Goals:**
- Saved filters (P2). Server-side filtering (the list view does that).

## Decisions

### 1. Two values for search
`SearchBox` keeps local `value` state for the input. A 150 ms debounced effect writes it to nuqs `q` (`useQueryState("q", parseAsString.withDefault("").withOptions({ shallow: true }))`), using the nuqs `throttleMs` or `limitUrlUpdates` option if the installed version supports it. Otherwise use a small `setTimeout` debounce. The board reads `q` and passes `useDeferredValue(q)` into the column selectors (vercel-react-best-practices `rerender-use-deferred-value`). The input stays urgent, and the filter work is a low-priority render.

### 2. Pure filter function
`filterTasks(tasks, { q, assignee, meId })` lives in `filter-tasks.ts` and is unit-tested. Assignee values: `"me"`, `"unassigned"`, or a user id (the same words the list view sends to the API as `assignedTo`, PRD 11.9). A task matches "unassigned" when `assignedTo` is null, and a user id when `assignedTo?.id` equals it. The column selector is `useCallback`-built from the deferred filter values, so it changes only when a filter changes.

### 3. Empty-by-filter state
`Board` computes `visibleTotal` from the same filtered data (one extra `select` for the count) and shows the empty-by-filter state in place of the lanes, so that the user is not left with four empty columns.

### 4. Visual design (`docs/design-system.md` sections 4.4, 9.2, 10 and 11)
- **Filter bar.** A row under the page header with 8 px gaps: the search input (240 px, `md`, a 16 px `Search` icon inside on the left, the placeholder "Search tasks…") and the assignee select (`md`, labeled "Assignee: All", "Assignee: Me" or the member's name). "New task" stays on the right of the page header.
- **Clear search.** When the input has text, an `icon-sm` ghost `X` button appears inside it on the right (`aria-label` "Clear search"). Escape in the input also clears it. The input keeps its width.
- **Active filter.** An active filter looks like a selected control: `shadow-key-pressed` and `ink` text, like a pressed key. Not green: green means live, success and focus (design system 4.4).
- **Assignee options.** "All", "Me" and "Unassigned" come first, then a separator, then the members, each with a 20 px avatar 8 px before the name. "Unassigned" shows the dashed circle. The selected option shows a check.
- **Stale results.** While `q !== deferredQ`, the lanes dim to 0.7 opacity with no transition: it lasts a frame or two, and a transition would flicker.
- **No animation on filtering.** Cards appear and disappear instantly (emil-design-eng: high-frequency actions are not animated).

## Risks / Trade-offs

- [Deferred filtering shows stale results for one frame] → Acceptable. That is the point of deferral. Dim the lanes to 0.7 opacity while `q !== deferredQ` so that the state is honest.
- [The URL updates on every debounce create history entries] → Use `history: "replace"` for `q` and `assignee`.
