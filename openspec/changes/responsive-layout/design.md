# Design

## Context

The shell grid, board lanes, drawer `Sheet` and tables exist. The breakpoints come from PRD 18.3: `md` = 768 px, `lg` = 1024 px.

## Goals / Non-Goals

**Goals:**
- Fully usable on a 375 px phone, without a separate mobile app structure.

**Non-Goals:**
- Native gestures beyond what dnd-kit and Radix give.

## Decisions

### 1. Shell
- `< md`: the grid becomes one column. The topbar gets a `Menu` button (`icon` size, left of the wordmark, `aria-label` "Open navigation") that opens `Sheet side="left"` with the same `Sidebar` content (composition: the same component in two containers). The sheet is `min(288px, 85vw)` wide on `raised` over `scrim-soft`, and slides in with the drawer motion from `docs/design-system.md` 9.2. It closes on route change through a `usePathname` effect.
- `md`–`lg`: a 64 px icon rail. Each item becomes an icon with a `Tooltip`. The project list shows tint squares with tooltips.

### 2. Board mode
`useMediaQuery("(max-width: 767px)")` through `useSyncExternalStore` (no hydration mismatch: the server snapshot is `false`, and the board renders client-only data anyway). On mobile: `StatusTabs` (shadcn `Tabs` styled as the design system segmented control: a `lane` track, four equal segments with the status blaze, a short name and the count in `tabular-nums`, 40 px tall on touch) plus one `Column`, with `activeStatus` stored in a nuqs param `col` (`history: "replace"`). Tabs are `useDroppable` targets with ids `tab:<status>`, so the existing `onDragEnd` handles them through a status lookup. Tab switching is instant, with no slide (frequent action).

### 3. Drawer and dialogs
The drawer width becomes `w-full md:w-[480px]`. Dialogs use `w-[calc(100%-32px)]` with their design system max width (440 or 400 px). The drawer header and footer are sticky so that close and the footer actions stay reachable. Toasts move to the bottom center under 768 px (`setup-api-client` decision 6a).

### 4. Tables
Under `md`, rows render as `grid` blocks with `<dt>`/`<dd>` labels (the same row component with responsive classes, not a separate component tree). The header row is hidden.

### 5. Hover-only controls
Every hover-revealed control (card menu, subtask delete, member remove) uses one utility: hidden with `opacity-0` and shown on `group-hover` and `group-focus-within`, plus `@media (hover: none) { opacity: 1 }`, so touch users always see it and keyboard users always reach it. Touch sizes come from `setup-foundation`: on coarse pointers, `md` controls are 40 px and small icon buttons have a 40 × 40 px hit area.

## Risks / Trade-offs

- [A long press conflicts with page scroll] → The `TouchSensor` delay of 180 ms with tolerance keeps scrolling usable. Tune it on a real phone.
