# Proposal

## Why

When a teammate's change moves a card, the user must notice what changed without being startled. Screen-reader users must hear it too (NFR-10). And when two people edit the same task, a remote update must never wipe out text the user is typing (FR-TASK-11).

## What Changes

- Highlight a card for 2 seconds when another member creates or changes it, and show that member's avatar on the card for the same time. There is no animation under reduced motion.
- Make remote changes glide: cards move from their old to their new positions with a FLIP animation, which also keeps remote changes out of the layout-shift score.
- Announce remote board changes in an `aria-live="polite"` region, for example "rafi moved Fix login to Done", at most once every 2 seconds.
- In the drawer, when a remote update arrives for a field the user is editing, keep the user's text and show "Another member changed this task." with a "Show latest" button.

PRD IDs covered: FR-BOARD-13, FR-TASK-11, NFR-10, NFR-11, PERF-24, PERF-35.

Backend dependencies: BE-18.

Changes that must be applied before this one: `realtime-task-events`, `task-drawer-edit`. P0 must be deployed.

## Capabilities

### New Capabilities
- `live-change-feedback`: How users notice changes made by others (visual highlight and screen-reader announcements) and how the drawer protects in-progress edits from remote updates.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/features/realtime/{highlight-store,announcer}.ts`, `src/features/board/flip.ts` (+ test), `src/features/board/components/live-announcer.tsx`, `src/features/tasks/components/conflict-notice.tsx`.
- `TaskCard` reads its highlight and actor and carries `data-task-id`. `Column` runs the FLIP layout effect. The drawer fields check for a conflict before applying remote data.
