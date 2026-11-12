# Proposal

## Why

The app must work on mobile browsers (PRD 1.3), and reviewers often open portfolio links on a phone first. The desktop shell, four side-by-side columns and wide tables do not fit a 375 px screen.

## What Changes

- Under 768 px: the sidebar becomes a sheet that opens from a menu button in the topbar. The board shows one column at a time with status tabs (with counts) on top. The drawer takes the full width. The members and list tables become stacked rows.
- From 768 to 1023 px: the sidebar collapses to an icon rail with tooltips, and the board scrolls horizontally.
- On touch devices, card menu buttons are always visible. On mobile, a card dropped on a status tab moves to that status.

PRD IDs covered: FR-SHELL-05, FR-BOARD-12, 18.3, FR-BOARD-10 (touch on mobile), 1.3 (mobile browsers).

Backend dependencies: none.

Changes that must be applied before this one: `task-list-view`, `members-manage`, `board-card-actions`. P0 must be deployed.

## Capabilities

### New Capabilities
- `responsive-layout`: How the shell, board, drawer and tables adapt to phone and tablet widths.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/components/layout/{mobile-nav,sidebar-rail}.tsx`, `src/features/board/components/status-tabs.tsx`.
- Responsive classes across the shell, board, drawer and tables. A `useMediaQuery` hook for the board mode.
