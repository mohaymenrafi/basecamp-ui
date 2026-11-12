# Proposal

## Why

The repo is still the Create Next App starter: `app/` sits at the root, it uses Geist and placeholder styles, nothing validates env vars, and there is no test runner or formatter. Every later change needs one shared base: folder layout, design tokens, fonts, env parsing, security headers and tooling. Building that base first keeps feature PRs small. It also makes sure the app looks like one product from the first screen.

## What Changes

- Move application code to `src/` (`src/app`, `src/features`, `src/lib`, `src/components`, `src/types`, `src/test`) and point the `@/*` alias at `src/*`.
- Create the route groups `src/app/(auth)` and `src/app/(app)` with placeholder layouts.
- Replace the starter styles with the "Trailhead" tokens from `docs/design-system.md` (section 16): OKLCH colors for the light and dark themes, a type scale with six roles, two font weights, radius, elevation and motion tokens as Tailwind v4 theme variables. Remove Tailwind's default palette, font weights, font sizes and `ease-in`, so off-system values cannot be used. The dark tokens are defined but not switched on until `theme-dark-mode`.
- Add `pnpm check:contrast` (`scripts/check-contrast.mjs`, already in the repo) and run it in CI, so every token change is checked against WCAG 2.2 AA in both themes.
- Load IBM Plex Sans in weights 400 and 600 through `next/font` (PERF-11, PERF-32).
- Add the global rules for focus rings, selection, caret, icon stroke, touch sizes, iOS input zoom and scrollbars (design system sections 6, 7.4 and 10).
- Initialize shadcn/ui with the base primitives that later changes use: button, input, label, textarea, checkbox, dialog, sheet, dropdown-menu, select, tooltip, badge, avatar, skeleton, separator, sonner. Restyle each one against design system sections 10 and 11.
- Add `src/lib/env.ts`, which uses Zod to validate the public env vars, and `.env.example` (PRD 20.2). A missing required var fails the build.
- Add security headers through `headers()` in `next.config.ts` (NFR-14).
- Add an API-origin preconnect with credentialed CORS mode to the root layout (PERF-14).
- Add Prettier, a `typecheck` script, Vitest with React Testing Library and jsdom, and an ESLint rule that forbids `dangerouslySetInnerHTML` (NFR-13).
- Turn on `typedRoutes`.

PRD IDs covered: PERF-11, PERF-14, PERF-32, PERF-42 (import rule), NFR-06 (light theme; dark tokens verified by script), NFR-07 (focus), NFR-11 (motion tokens), NFR-13, NFR-14, NFR-17, section 6.2 route-group and env rules, section 7.2 folder structure, section 17.5 (design system), section 20.2 env rules.

Backend dependencies: none.

Changes that must be applied before this one: none. This is the first change.

## Capabilities

### New Capabilities
- `app-foundation`: Base guarantees that every page of the web app gets: validated configuration, security headers, self-hosted fonts, the API preconnect, an accessible base theme and safe text rendering.

### Modified Capabilities
<!-- none -->

## Impact

- Moves `app/` to `src/app/`. Updates `tsconfig.json` paths and the Tailwind source globs.
- New dependencies: `zod`, shadcn/ui and its peer packages (`class-variance-authority`, `clsx`, `tailwind-merge`, `tw-animate-css`, Radix primitives), `lucide-react`, `sonner`, `prettier`, `prettier-plugin-tailwindcss`, `vitest`, `@vitejs/plugin-react`, `jsdom`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`.
- New files: `src/lib/env.ts`, `.env.example`, `components.json`, `vitest.config.ts`, `.prettierrc`. Uses the existing `docs/design-system.md` and `scripts/check-contrast.mjs`.
- New script: `check:contrast`. It runs in the `check` CI job once `setup-ci-deploy` adds that job.
- `next.config.ts` gains `headers()`, `typedRoutes` and env validation at build time.
