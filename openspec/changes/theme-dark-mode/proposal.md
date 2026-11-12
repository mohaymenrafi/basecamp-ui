# Proposal

## Why

Many people work in dark mode all day, and an app that ignores the system setting feels foreign. A Light, Dark and System choice with no flash on load is part of making users feel at home. The dark tokens have existed and passed `pnpm check:contrast` since `setup-foundation`, so this change only adds the switch. It comes first in M5, so every P1 screen is built and checked in both themes once, instead of a retrofit at the end.

## What Changes

- Turn on the dark theme with a `dark` class on `<html>`. The tokens, the `dark` custom variant and the dark elevation values already exist (`docs/design-system.md` section 16).
- Add a theme control in the topbar with Light, Dark and System. Store the choice in `localStorage` (wrapped in try/catch). System follows `prefers-color-scheme`, including live changes.
- Apply the stored theme before first paint with a small inline script in the root layout, so there is no flash of the wrong theme. This also applies on the auth pages.
- Keep the browser chrome color in step with the choice: update the `theme-color` meta when the user forces Light or Dark.
- Walk through every screen that exists in dark mode and fix any component that does not use tokens. `pnpm check:contrast` already verifies the dark pairs.

PRD IDs covered: FR-SHELL-06, NFR-06 (dark), 7.3 (preferences in `localStorage`), 3 (Theme P1 row).

Backend dependencies: none.

Changes that must be applied before this one: `app-shell`, `brand-identity` (theme-color metas). P0 must be deployed.

## Capabilities

### New Capabilities
- `theme`: Choosing between light, dark and system appearance, remembered per browser and applied with no flash.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/components/layout/theme-toggle.tsx`, `src/lib/theme.ts`, `src/components/theme-script.tsx`.
- No token changes in `globals.css`. The root `<html>` gets `suppressHydrationWarning`.
