# Design

## Context

The PRD defines the state copy (17.2), the copy rules (17.3) and the permission matrix (12.2). The visual system comes from `docs/design-system.md`, and the restyled shadcn primitives from `setup-foundation`. The `ApiError` type comes from `setup-api-client`.

## Goals / Non-Goals

**Goals:**
- One import for each state, so that features cannot drift from the copy.
- A permission helper that is impossible to bypass by accident.

**Non-Goals:**
- Route-level error boundaries and the not-found page. `app-shell` adds them.

## Decisions

### 1. Matrix as data
`const MATRIX: Record<Action, readonly ProjectRole[]>`, plus a separate guard for the conditions on `member.add`, `member.updateRole` and `member.remove`. Tests run through the matrix with `it.each` over every action and role pair (45 cases), plus the condition cases.

### 2. State components as explicit variants (vercel-composition-patterns `patterns-explicit-variants`)
Use separate `ErrorState`, `ForbiddenState` and `NotFoundState` components instead of one `<State kind=...>` with boolean flags. `QueryBoundary` is a compound component: `<QueryBoundary query={q} skeleton={<BoardSkeleton/>} notFoundTitle="..." forbidden="not-found">{data => ...}</QueryBoundary>`. It reads `ApiError.status` and `code` and never reads `message` for decisions. `forbidden` is `"forbidden"` (default) or `"not-found"`; every project route passes `"not-found"`, so a non-member who gets 403 sees "This project does not exist or you do not have access." (PRD 12.1 rule 5). A string option, not a boolean, keeps the call sites readable (vercel-composition-patterns).

### 3. Delayed skeleton
`DelayedSkeleton` renders nothing for 200 ms, then the skeleton. It uses a CSS `animation-delay` on opacity, so that the skeleton is in the DOM from the start: it reserves its space (PERF-30) and needs no timer re-render. Skeleton blocks use `lane` with the radius of the content they stand for, and a 1.6 s linear shimmer made by translating a gradient `::after` (transform only, never `background-position`). Under reduced motion the blocks are static (design system 9.2 and 11).

### 4. Visual treatment (`docs/design-system.md` sections 4.2, 11 and 12.4)
- **States.** Empty, error, forbidden and not-found states use the inline empty-state anatomy: a left-aligned block inside the content area, not a centered hero. A 20 px icon in `ink-muted` (`Inbox` for empty, `CircleAlert` for error, `Lock` for forbidden, `Compass` for not found), a `heading` title, one `body` sentence in `ink-muted` (max 72ch), and an action button. `EmptyState` has an optional `preview` slot for the first-run ghost cards (design system 12.4), which `projects-list-create` fills.
- **`ConfirmDialog`** is shadcn `AlertDialog` restyled as the design system dialog: `raised`, `rounded-2xl`, `shadow-overlay`, `scrim` backdrop, 400 px wide, 200 ms in and 150 ms out (opacity and `scale(0.96)`, centered, `--ease-out`). Focus starts on Cancel through `autoFocus`. The action uses the `destructive` variant.
- **Identity.** `src/lib/identity.ts` maps an id to one of the six identity names (clay, ochre, moss, lake, dusk, heather) with a small deterministic string hash (FNV-1a), so a person or project keeps its hue everywhere. `pnpm check:contrast` already verifies the six initials pairs in both themes.
- **`UserAvatar`** takes a `UserSummary` and is a circle at 20, 24, 28, 32 or 48 px. `hasAvatarImage(user)` in `src/lib/format.ts` is true only when `avatar.url` is set and is not the backend default `https://placehold.co/200x200` (the API gives every new user that URL). `avatar.localPath` is ignored. Image avatars use `next/image` with a 1 px `ink` 8 % inner ring. Initials use the identity background and initials tokens through CSS variables. An unassigned task uses a 1 px dashed `line-strong` circle: it carries meaning, so it needs 3:1, which `line` would not give.
- **`Blaze`** is the category marker: 4 × 12 px (3 × 10 px inside badges and menus), `rounded-xs`, a status token or an identity mark color, `aria-hidden`, always next to a text label.
- **`Notice`** is the inline note: 16 px icon plus `small` text. The `info` variant uses `ink-muted`. The `caution` variant uses `caution-subtle`, `ink` text and a `status-progress` icon (conflict notice, preview banner).
- **`Spinner`**: 16 px ring with a 1.5 px stroke and a 90° gap, `currentColor`, 700 ms linear rotation. It keeps turning under reduced motion, because it is essential feedback and does not move across the screen.

### 5. Formatting
`formatRelative(date)` uses `Intl.RelativeTimeFormat` with `numeric: "auto"` and picks the unit from the time difference. `formatDate(date)` uses `Intl.DateTimeFormat` with `dateStyle: "medium"`. Cache the formatters at module level (vercel-react-best-practices `js-cache-function-results`).

## Risks / Trade-offs

- [Relative times go stale on long-open pages] → Acceptable. The refetches on focus and socket events re-render often. No ticking timer.
- [A hashed avatar hue hurts contrast] → The six identity pairs are fixed tokens verified by `pnpm check:contrast` in both themes.
