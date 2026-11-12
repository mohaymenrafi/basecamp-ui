# Design

## Context

The visual system comes from `docs/design-system.md`; its tokens and primitives are built in `setup-foundation`, and the `Wordmark` in `brand-identity`. `useLogout` comes from `auth-login-register`. Sentry is set up by `setup-monitoring`. The PRD 10.1 wireframe sets the regions.

## Goals / Non-Goals

**Goals:**
- A familiar, calm frame (vercel-composition-patterns: compound slots, no boolean props).
- Slots that later changes fill without editing the shell.

**Non-Goals:**
- Mobile sheet and tablet icon rail (`responsive-layout`).
- Live status logic (`realtime-connection`), theme switching (`theme-dark-mode`), project data (`projects-list-create`).

## Decisions

### 1. Composition over flags
The shell exposes compound parts: `<AppShell><AppShell.Sidebar>…</AppShell.Sidebar><AppShell.Main>…</AppShell.Main></AppShell>`. Feature changes register sidebar sections and topbar items by rendering components into these parts from `(app)/layout.tsx`. There are no `showStatus` or `showTheme` props (`architecture-avoid-boolean-props`).

### 2. Layout with CSS grid
`grid-template-columns: 248px 1fr` and `grid-template-rows: 52px 1fr`. The shell fills the rest of the root `body` column with `flex-1 min-h-0`, not `h-dvh`: on preview builds the 32 px banner sits above it (`setup-ci-deploy`), and `h-dvh` would push the shell 32 px below the fold. The sidebar and the content scroll on their own. The board needs its own horizontal scroll inside the content, so the shell never scrolls as a whole.

### 3. Visual treatment (`docs/design-system.md` sections 3.2, 7.2, 10 and 11)
- **Surfaces.** The topbar and sidebar are `surface` with 1 px `line` borders, and the content is `canvas`. The chrome reads lighter than the work area, which keeps attention on the content.
- **Topbar.** 52 px high. Left: the `Wordmark` (from `brand-identity`), linking to `/projects`, its left edge 16 px from the window edge so it lines up with the sidebar row text. Right, with 8 px gaps: the 112 px status slot, the theme slot (28 px), and the account trigger (a 28 px `UserAvatar` inside a 32 px ghost button with `aria-label` "Account menu").
- **Sidebar rows.** 32 px, 8 px padding (x), `rounded-md`, `body` text, 16 px icons in `ink-muted`, 10 px between icon and label. Hover: `fill-hover` (120 ms `ease`, background only). Active: `fill-selected` and an `ink` icon. Never change the font weight and never add an accent bar: a weight change makes the label wider and moves its truncation, and pine stays reserved for actions and live state (design system 4.4). The focus ring is inset (`outline-offset: -2px`) so the sidebar's scroll area does not clip it.
- **Section labels.** "Projects" and "Project" in `caption`, `ink-muted`, sentence case, 16 px above and 6 px below. No all-caps.
- **`PageHeader`.** The title in the `title` role, left-aligned; actions on the right with 8 px gaps, `md` buttons; 20 px top, 12 px bottom and 24 px side padding.
- **Account menu.** shadcn `DropdownMenu` styled as the design system menu: `raised`, `rounded-xl`, `shadow-overlay`, 160 ms in and 120 ms out from the Radix transform origin with `--ease-out`, and no animation when opened with the keyboard. At the top: the username (`body` 600) and email (`small`, `ink-muted`, truncated) as non-interactive text, then a separator, "Account" (`UserRound` icon) and "Log out" (`LogOut` icon).
- **Status slot.** A fixed 112 px area, empty for now. `realtime-connection` fills it.
- **Error screens.** The in-shell error and not-found screens use the inline empty-state anatomy from `setup-shared-ui` in the content area. `global-error.tsx` replaces the root layout, so it renders a minimal centered card with the light token values inlined, and does not depend on the app's CSS loading.

### 4. Document title
`DocumentTitle` is a client component that renders React 19 `<title>` from `page` and an optional `project`. React hoists it into `<head>`. Static pages keep `metadata.title`.

### 5. Error boundaries
`(app)/error.tsx` is a client component that calls `Sentry.captureException(error)` in an effect. "Reload" calls the `reset` prop (Next.js 16 error boundary API; check the current prop name in `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/error.md`). It renders inside the shell. `global-error.tsx` renders its own `<html><body>` with the same copy and no shell. `not-found.tsx` uses the shared `NotFoundState` look in a centered card.

## Risks / Trade-offs

- [Empty slots look unfinished until later changes] → The slots reserve width only. The visible content in this change is the wordmark, the sidebar section labels and the account menu.
- [Errors inside the shell itself are not caught by `(app)/error.tsx`] → `global-error.tsx` covers them.
