# Proposal

## Why

Every screen needs the same loading, empty, error, forbidden and not-found states, the same confirm dialog, and the same permission checks. If each feature builds its own, the copy drifts, the layout shifts, and role checks end up as scattered string comparisons, which PRD 7.1 rule 6 forbids. Building them once, before any feature, keeps feature changes small and consistent.

## What Changes

- Add `src/lib/permissions.ts`: the PRD 12.2 matrix in one object and `can(role, action, ctx?)`, with unit tests for every row plus the owner and self conditions.
- Add the shared state components in `src/components/feedback`: `DelayedSkeleton` (shows after 200 ms), `EmptyState`, `ErrorState`, `ForbiddenState`, `NotFoundState`, `ConfirmDialog`, `Spinner`.
- Add `QueryBoundary`, a small helper that turns a query's state into the right state component, and maps 403 to forbidden and 404 to not found (PRD 17.1). On project routes, 403 also maps to not found (PRD 12.1 rule 5: a non-member now gets 404, BE-26 done; the 403 mapping stays as a defense).
- Add `src/lib/format.ts`: relative time ("2 hours ago"), absolute dates ("Member since ..."), and initials for avatar fallbacks, all with `Intl`.
- Add `UserAvatar`: `next/image` with a fixed size for a real `avatar.url`, or initials with no image request (PERF-18), colored from the design system identity palette. The backend default `https://placehold.co/200x200` counts as no avatar (PRD 7.4 rule 2), so no `remotePatterns` entry is needed until avatar upload exists.
- Add the small shared visuals from `docs/design-system.md` section 11: `Blaze` (status and project marker), `Notice` (info and caution notes), and `src/lib/identity.ts` (stable id → identity hue).

PRD IDs covered: section 12 (12.1 rules 1–3, 12.2, 12.3), 17.2, 17.3, PERF-18, PERF-30 (skeleton sizing rule), PERF-33 (overlays do not push content), PERF-42 (Intl dates), NFR-08 (dialog focus), section 19 unit tests (`can()` matrix).

Backend dependencies: none.

Changes that must be applied before this one: `setup-foundation`, `setup-api-client`.

## Capabilities

### New Capabilities
- `permissions`: The client-side permission model: which role may do which action in a project, including the owner and self conditions.
- `ui-states`: The shared loading, empty, error, forbidden and not-found states, the confirm dialog, avatar fallback and date formatting that all screens use.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/lib/permissions.ts` (+ test), `src/lib/format.ts` (+ test), `src/lib/identity.ts` (+ test), `src/components/feedback/*`, `src/components/user-avatar.tsx`, `src/components/blaze.tsx`, `src/components/notice.tsx`.
- `next.config.ts` gains `images.remotePatterns` for `placehold.co`.
- No new dependencies.
