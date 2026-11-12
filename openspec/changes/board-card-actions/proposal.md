# Proposal

## Why

Drag is not for everyone: some users cannot or do not want to drag, and many actions should not need the drawer. A "more" menu on each card gives a direct way to move, share or delete a task, and a copy-link button in the drawer makes task links easy to share.

## What Changes

- Add a "more" menu to each board card with "Move to" (a submenu of the other statuses), "Copy link", and "Delete" (only if `can(role, "task.delete")`, with the same confirm dialog as the drawer).
- Add the link button in the drawer header: it copies the full URL with `?task=<id>` and shows "Link copied."
- "Move to" uses the same optimistic update as drag, with no success toast.

PRD IDs covered: FR-BOARD-11, FR-TASK-10, 11.8 (card "more" menu), NFR-07, 17.4 (no toast for status change).

Backend dependencies: none new.

Changes that must be applied before this one: `board-drag-quick-add`, `task-drawer-create-delete`. P0 must be deployed.

## Capabilities

### New Capabilities
- `task-card-actions`: Quick actions on a board card (move, copy link, delete) and copying a task link from the drawer.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/features/board/components/card-menu.tsx`, `src/features/tasks/components/copy-task-link-button.tsx`, `src/lib/copy-to-clipboard.ts`.
- `TaskCard` markup changes so that the menu button is not nested inside the card link.
