# Design

## Context

The dark tokens, the `@custom-variant dark` rule and the dark elevation values are already in `globals.css` (`docs/design-system.md` section 16), and `pnpm check:contrast` verifies them in CI. PRD rule 6 says to add no library that section 6 does not list, so `next-themes` is not used.

## Goals / Non-Goals

**Goals:**
- No flash, no hydration mismatch warnings, no extra dependency.

**Non-Goals:**
- Per-project themes.

## Decisions

### 1. Inline theme script without `dangerouslySetInnerHTML`
`ThemeScript` renders `next/script` with `id="theme"` and `strategy="beforeInteractive"`, and the script as its children string. It reads `localStorage.theme` in a try/catch, resolves `system` with `matchMedia`, and sets `document.documentElement.classList` and `style.colorScheme`. This satisfies the NFR-13 lint rule (vercel-react-best-practices `rendering-hydration-no-flicker`). `<html suppressHydrationWarning>` covers the class difference. CSP: the script is inline, and `'unsafe-inline'` is already allowed for scripts (`setup-foundation` decision 6).

### 2. Runtime control
`src/lib/theme.ts` holds a tiny store (`get`, `set`, `subscribe`) that writes storage in try/catch, toggles the class, and listens to `matchMedia("(prefers-color-scheme: dark)")` changes while the choice is `system`. `ThemeToggle` reads it with `useSyncExternalStore`.

### 3. Dark rules (no new tokens)
The tokens exist. What this change verifies, screen by screen, is that components follow the dark rules of the design system: elevation by lightness (`canvas` < `lane` < `surface` < `raised`); overlays on `raised` with the dark `shadow-overlay` (a 1 px `line` ring, a faint top highlight and a deep shadow); black scrims; primary buttons with dark text (`primary-foreground`); identity hues in their dark tones. A component that looks wrong in dark almost always uses a raw value or the wrong token. Fix the component, not the token.

### 4. Control design
A 28 px ghost icon button in the topbar theme slot (`Sun`, `Moon` or `Monitor` for the current choice) opens a small `DropdownMenu` with the three options and a check on the current one. Switching themes does not animate colors, because a global transition looks laggy (emil-design-eng). To avoid partial transitions, add `transition: none` to everything for one frame during the switch.

### 5. Browser chrome follows the choice
`brand-identity` declares two `theme-color` metas keyed to `prefers-color-scheme`. When the user forces Light or Dark, `theme.ts` sets both metas to that theme's canvas (#F4F7F8 or #0D1417). Choosing System restores the media-keyed pair. The theme script does the same before first paint.

## Risks / Trade-offs

- [Status colors lose meaning on dark] → The dark status values pass 3:1 on every dark surface, and `pnpm check:contrast` keeps it that way.
