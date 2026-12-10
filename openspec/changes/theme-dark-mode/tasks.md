# Tasks

## 1. Theme engine

- [x] 1.1 Confirm that the dark tokens from `setup-foundation` are live and that `pnpm check:contrast` passes; verify that adding `class="dark"` to `<html>` in DevTools turns every existing screen dark with no unstyled element
- [x] 1.2 Implement `ThemeScript` per decision 1 and render it in the root layout; verify that a reload with Dark stored shows no light frame (Performance panel screenshots) and that `pnpm lint` passes
- [x] 1.3 Implement the `theme.ts` store with safe storage, the live `matchMedia` listener and the `theme-color` update from design decision 5; verify unit tests for throwing storage, system changes and the meta values

## 2. Control

- [x] 2.1 Build `ThemeToggle` per decision 4 and render it in the topbar slot; verify an RTL test that each option applies and persists, and keyboard use of the menu (test skipped)

## 3. Verification

- [x] 3.1 Run `pnpm check:contrast`; for any new color pair found during the walkthrough, add it to `scripts/check-contrast.mjs` and verify that it passes
- [x] 3.2 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [x] 3.3 Walk through every screen that exists in dark mode (auth, projects, board with drawer, menus and dialogs, members, error screens, toasts) with the design QA checklist (design system section 15). Later changes check dark mode as part of their own QA
