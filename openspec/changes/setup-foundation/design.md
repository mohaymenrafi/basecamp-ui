# Design

## Context

The repo has Next.js 16.4 with `cacheComponents: true` and `partialPrefetching: true` already in `next.config.ts`, and Tailwind v4 set up through `@tailwindcss/turbopack`. `app/` sits at the root, with Geist fonts. PRD section 7.2 defines the `src/` structure, and the Next.js `src` folder convention supports it (`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/src-folder.md`). None of the installed skills prefer `app/` over `src/`, so the PRD layout wins.

## Goals / Non-Goals

**Goals:**
- Implement the tokens and primitives of `docs/design-system.md`, so every UI change reuses them without redefining.
- Tooling that later changes can rely on: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm format`.
- Build-time safety for env and headers.

**Non-Goals:**
- No API client, query client or providers. Those come in `setup-api-client`.
- No dark theme switching. `theme-dark-mode` adds it. The dark tokens are live here, so the palette is one verified system.
- No logomark, app icons or link preview. `brand-identity` adds them.
- No real screens. Route groups get placeholder layouts only.

## Decisions

### 1. `src/` layout and aliases
Move `app/` to `src/app/`. Set `"@/*": ["./src/*"]`. Keep `public/`, config files and `.env*` at the root, as the Next.js docs require. Next.js ignores `src/app` when a root `app/` exists, so delete the root `app/` in the same commit.

### 2. Keep `cacheComponents`
The repo already turns it on. Authenticated pages are client components, and the `(auth)` pages must prerender (PERF-10). This works with Cache Components as long as client components that read search params sit under a `<Suspense>` boundary. Rule for later changes: wrap any component that uses `useSearchParams` or nuqs in Suspense, and check with `pnpm build` that `/login` stays static. Alternative considered: turn it off. Rejected, because the setting is already on and costs nothing for client-rendered pages.

### 3. Visual system: implement `docs/design-system.md`
The visual system ("Trailhead") lives in `docs/design-system.md`, not in this change, so it survives when this change is archived. This change implements its foundations:

- **Tokens.** Copy section 16 ("`globals.css` starter") into `src/app/globals.css`: the OKLCH tokens for light (`:root`) and dark (`.dark`), the `@theme` lockdown (`--color-*`, `--font-weight-*`, `--text-*` and `--ease-in` set to `initial`), the type scale, radius scale, easing tokens, the `@theme inline` utilities and shadcn aliases, and the base layer. The dark block is live from day one. Nothing turns it on until `theme-dark-mode` adds the switch, but `auth-recovery-demo` uses a nested `.dark` subtree for the trailhead's miniature board.
- **Why OKLCH and the lockdown.** OKLCH keeps tints and both themes perceptually even. Removing Tailwind's default palette, weights and sizes makes off-system values fail to compile into classes, which is cheaper than reviewing every PR for stray `bg-blue-500` or `font-medium`.
- **Name trap.** Pine is shadcn's `primary`. shadcn's `accent` is the neutral hover surface of menus and ghost buttons, mapped to `fill-hover`. Pointing `--accent` at pine would turn every menu-item hover pine.
- **Contrast is a script, not a manual check.** `scripts/check-contrast.mjs` (already in the repo) parses `globals.css` and asserts every pair in design system section 4.3 in both themes. Add `"check:contrast": "node scripts/check-contrast.mjs"` and run it in the `check` job. Control boundaries (inputs, selects, checkboxes, outline buttons) use `line-strong` (3.4:1 or better). `line` (about 1.3:1) is decorative only.
- **Type.** IBM Plex Sans 400 and 600 through `next/font/google` (`variable: "--font-plex-sans"`, Latin subset, `display: "swap"`, `adjustFontFallback` on). Six roles: `caption`, `small`, `body`, `heading`, `title`, `display`, with tracking per role (design system 5.2). `font-synthesis: none`.
- **Icons.** The global `.lucide` rule draws every icon with a 1.5 px stroke at any size (design system 6).
- **Touch and iOS.** Form controls use 16 px text on coarse pointers, so iOS Safari does not zoom on focus. `md` controls grow to 40 px on coarse pointers (design system 7.4).
- **Hover.** Use Tailwind's `hover:` variant only. Tailwind v4 wraps it in `@media (hover: hover)`, which gates hover states on touch devices (review-animations standard 8).

Alternative considered: keep hex values and Tailwind's default palette. Rejected, because it allows drift and makes the dark theme a second, unverified palette.

### 4. shadcn/ui setup
Run `pnpm dlx shadcn@latest init` with CSS variables, then replace the generated tokens with section 16 of the design system. Add only the primitives listed in the proposal, then restyle each one once against design system sections 10 and 11:

- Replace every `font-medium` and `font-bold` with `font-semibold` or `font-normal` on purpose, and every default text size (`text-xs`, `text-sm`, `text-base`) with a role (`text-caption`, `text-small`, `text-body`). After the lockdown these classes compile to nothing, so a missed one shows up as unstyled text on the scratch page.
- Button variants `default` (pine), `outline`, `secondary`, `ghost`, `destructive`, `danger-ghost`, `link`; sizes `sm` 28 px, `md` 32 px (default), `lg` 40 px, `icon-sm` 28 px, `icon` 32 px. Loading state keeps the width (label transparent, spinner centered, `aria-busy`).
- Inputs, selects and checkboxes use `line-strong` borders. Placeholders use `ink-muted`.
- Overlays: menus and popovers on `raised` with `rounded-xl` and `shadow-overlay`, scaling from the Radix transform origin; dialogs `rounded-2xl` with the `scrim` backdrop; the sheet uses `scrim-soft`.
- Each primitive gets its reduced-motion behavior from design system 9.2 (`motion-reduce:` drops zoom and slide, keeps the fade).
- Tooltip provider: 400 ms delay, 0 ms skip delay between tooltips.

Later changes add new primitives through the CLI only when they need them, and restyle them the same way.

### 5. Env validation (`src/lib/env.ts`)
Use a Zod schema with static `process.env.NEXT_PUBLIC_*` references, because Next.js inlines only literal references. Import it from `next.config.ts` so that a parse error fails `next build` (PRD 20.2). Export a typed `env` object. Alternative: `@t3-oss/env-nextjs`. Rejected, because it is a library that section 6 does not list.

### 6. Security headers
Add `headers()` in `next.config.ts` for `/:path*`. Build the CSP from `env`: `default-src 'self'`; `script-src 'self' 'unsafe-inline'`; `style-src 'self' 'unsafe-inline'`; `img-src 'self' data: blob: https://placehold.co`; `font-src 'self'`; `connect-src 'self' <API https> <API wss> https://*.ingest.sentry.io https://*.ingest.de.sentry.io`; `frame-ancestors 'none'`. `'unsafe-inline'` for scripts is a deliberate trade-off. Nonce-based CSP forces dynamic rendering, which breaks the static `(auth)` pages (PERF-10). Tokens are httpOnly and no HTML is injected (NFR-13), which limits the risk.

### 7. Preconnect
Use React DOM `preconnect(env.NEXT_PUBLIC_API_URL, { crossOrigin: "use-credentials" })` in the root layout (vercel-react-best-practices `rendering-resource-hints`).

### 8. Tooling
- Prettier with `prettier-plugin-tailwindcss` for class order.
- ESLint flat config: keep `eslint-config-next`, and add `react/no-danger: "error"` and `no-restricted-imports` for `lucide-react/dist/*` barrels.
- Vitest with jsdom, `@vitejs/plugin-react`, the `@/` alias, and RTL plus jest-dom setup in `src/test/setup.ts`.
- Scripts: `typecheck` (`tsc --noEmit`), `test` (`vitest`), `format` (`prettier --write .`), `format:check`.

## Risks / Trade-offs

- [IBM Plex Sans might not render `tabular-nums` with `next/font` subsetting] → Check a column count in the browser. If it fails, fall back to Public Sans.
- [The Tailwind lockdown hides shadcn styles silently] → The scratch page in task 3.4 renders every primitive and variant. Missing sizes or weights show as unstyled text there.
- [`vector-effect: non-scaling-stroke` misses an icon set that is not lucide] → Only lucide is allowed (PRD 6.1). Check that rendered icons carry the `lucide` class.
- [`'unsafe-inline'` in script-src weakens the CSP] → Accepted for v1 (decision 6). Revisit if the auth pages ever become dynamic.
- [shadcn CLI output can change between versions] → Pin the generated files in the repo, and do not rerun init later.
- [Moving `app/` breaks imports] → There is only starter code today, so the cost is low.
