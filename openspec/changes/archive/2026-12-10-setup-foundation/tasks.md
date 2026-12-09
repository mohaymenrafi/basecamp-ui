# Tasks

## 1. Project layout

- [x] 1.1 Move `app/` to `src/app/`, delete the root `app/`, update `tsconfig.json` paths to `./src/*`; verify `pnpm dev` serves `/`
- [x] 1.2 Create empty folders with `.gitkeep` per PRD 7.2 (`src/features`, `src/lib`, `src/components/{ui,layout,feedback}`, `src/types`, `src/test`); verify the tree matches PRD 7.2
- [x] 1.3 Create route groups `src/app/(auth)/layout.tsx` and `src/app/(app)/layout.tsx` as placeholder layouts; verify `pnpm build` succeeds
- [x] 1.4 Turn on `typedRoutes: true` in `next.config.ts`; verify `pnpm typecheck` passes

## 2. Configuration and headers

- [x] 2.1 Add `zod` and write `src/lib/env.ts` with the schema from design decision 5; verify a missing `NEXT_PUBLIC_API_URL` fails `pnpm build` with the variable name in the message
- [x] 2.2 Add `.env.example` with every variable from PRD 20.2 and no secrets, plus a local `.env.local` (git-ignored); verify `git status` does not list `.env.local`
- [x] 2.3 Add `headers()` with the CSP and the other three headers (design decision 6); verify with `curl -I http://localhost:3000/` that all four headers are present
- [x] 2.4 Add the API preconnect in the root layout; verify the rendered `<head>` contains the preconnect link with `crossorigin="use-credentials"`

## 3. Visual system (`docs/design-system.md`)

- [x] 3.1 Replace Geist with IBM Plex Sans 400/600 through `next/font/google` (`variable: "--font-plex-sans"`); verify in DevTools Network that fonts load from the app origin only, and that `tabular-nums` makes the digits of a test count equal width
- [x] 3.2 Run shadcn init (CSS variables, Tailwind v4), then replace `src/app/globals.css` with design system section 16; verify that `bg-canvas`, `text-ink-muted`, `bg-status-todo`, `text-caption` and `shadow-overlay` resolve, and that `bg-blue-500`, `font-medium` and `text-sm` generate no CSS
- [x] 3.3 Add the `check:contrast` script (`node scripts/check-contrast.mjs`); verify that it passes, then lighten `--line-strong` temporarily and verify that it fails and names the pair
- [x] 3.4 Add the shadcn primitives (button, input, label, textarea, checkbox, dialog, sheet, dropdown-menu, select, tooltip, badge, avatar, skeleton, separator, sonner) and restyle them per design decision 4 and design system sections 10 and 11; verify on a scratch page, in light and with `class="dark"` on `<html>`, that every variant and size renders with no unstyled text, `:active` scales to 0.97, and hover states do not appear in a touch emulator
- [x] 3.5 Check the global rules on the scratch page; verify that a 14 px and a 20 px lucide icon both draw a 1.5 px stroke, the focus ring shows on Tab and not on mouse click, a coarse-pointer emulator gives inputs 16 px text and `md` buttons 40 px height, and reduced-motion emulation removes the scale from dialogs and menus but keeps the fade
- [x] 3.6 Delete the scratch page and the starter `page.tsx` content (a minimal placeholder is enough); verify `pnpm build` succeeds

## 4. Tooling

- [x] 4.1 Add Prettier with `prettier-plugin-tailwindcss`, plus `format` and `format:check` scripts; verify `pnpm format:check` passes after one `pnpm format`
- [x] 4.2 Add the ESLint rules `react/no-danger: error` and the lucide barrel import restriction; verify a temporary `dangerouslySetInnerHTML` makes `pnpm lint` fail
- [x] 4.3 Add the `typecheck` script; verify `pnpm typecheck` passes
- [x] 4.4 Add Vitest, jsdom, RTL, jest-dom, user-event, `vitest.config.ts` with the `@/` alias, and `src/test/setup.ts`; write one test for `env.ts` parsing; verify `pnpm test --run` passes

## 5. Verification

- [x] 5.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm check:contrast`, `pnpm build`; all pass
- [x] 5.2 Load the app with the keyboard only and check that the focus ring is visible on the placeholder buttons; check that reduced motion turns off the press scale
