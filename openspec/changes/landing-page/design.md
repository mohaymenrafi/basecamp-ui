# Design

## Context

`src/app/page.tsx` redirects `/` to `/projects`. The auth pages are static (PERF-10) and use `AuthShell`: the wordmark on the housing and one card. The demo login exists (`DemoLoginButton`, `demoCredentials`, `useLogin`). The root layout is a `100dvh` flex column with the preview banner on top (design system 7.2). Real-time is not built (BE-18), so the page cannot show it (see the proposal).

## Goals / Non-Goals

**Goals:** a static, fast `/` that explains the product in one screen and starts the demo in one click; real screenshots in both themes with no layout shift; the Braun Instrument look, quiet and precise.

**Non-Goals:** marketing analytics, a pricing or contact section, motion beyond decision 7, a real-time block before BE-18, SEO work beyond the existing metadata.

## Decisions

### 1. A static Server Component page with two small client islands

`src/app/page.tsx` renders `LandingPage` from `src/features/landing/components/`. Every block is a Server Component, so the HTML is prerendered and the client JS is only the demo button. The page calls no API and reads no session (FR-LAND-01, FR-LAND-03). `pnpm build` must mark `/` as static (○).

*Why not reuse `PublicOnlyRedirect`:* FR-LAND-03 says the page does not check the session. A logged-in visitor uses "Log in", and the `/login` guard sends them on.

### 2. "Try the demo" reuses the login mutation

`LandingDemoButton` (client) reads `demoCredentials` from `demo-login-button.tsx` and calls `useLogin()` with `redirect: null`, so it lands on `/projects` like the login screen's demo button. It shows the button's own spinner and stays disabled while the app navigates away. On error it shows `notify.error` with the API message (network errors get the client's offline message) and becomes active again. When `demoCredentials` is null it renders a `Link` to `/login` with the same look (FR-LAND-02).

Two instances: the header (a light key, `outline`, size `md`) and the hero (the graphite key, size `lg`). The One Key Rule (design system 4.4) allows one graphite key per view; the header one is a light key.

A logged-in visitor who presses it is logged in as the demo user. That is acceptable for a public demo button and avoids a session check on load.

### 3. Screenshots: static imports, two images per screen, CSS picks the theme

Images live in `src/features/landing/media/` as WebP (2560 × 1600 captures, 2x of a 1280 × 800 viewport, so the UI reads larger in a smaller frame) and are imported statically, so `next/image` knows width and height and reserves the box (FR-LAND-04). `ThemedShot` renders the light and the dark `Image` with `dark:hidden` and `hidden dark:block`, following the class the theme script sets before hydration (Next.js image docs, "Theme detection").

- Hero board: `loading="eager"` and `fetchPriority="high"` on both images. Next.js preloads both, so both themes download; the hidden one is cheap (WebP) and the visible one starts early. Measured LCP on the hero image: 760 ms locally.
- Feature screens: default lazy loading. Browsers skip lazy images that are `display: none`, so only the current theme loads.
- `sizes` matches the layout: hero `(min-width: 1152px) 1104px, 100vw`; features `(min-width: 1152px) 616px, (min-width: 1024px) 55vw, 100vw`. The default quality (75) is used; Next.js 16 accepts only configured qualities.
- Each screen sits in a light bezel: an outer `surface` frame (`rounded-4xl`, 8 px padding, `shadow-panel`) around the image (`rounded-2xl`, `shadow-card`), concentric per design system 8.1. The app's own housing is the page's `canvas` color, so without the bezel the screen's edge disappears. No browser chrome, gradients or tilt (design system 4.4 rule 5).
- Alt text describes what the screen shows ("The board of the Website redesign project with four lanes…").

`scripts/capture-landing.mjs` recaptures them from the seeded app over the Chrome DevTools protocol (same approach as `docs/perf/measure.mjs`): the board (hero), the board mid-drag ("Write launch announcement" held over To do, then put back), the drawer for "Design homepage mockup" (assignee, description, subtasks) and members, light and dark. It converts PNG to WebP with the `sharp` that ships with Next.js (no new dependency). It hides sidebar rows of projects that are not in the seed (the perf scripts create "Perf board"). It is a dev script, not part of the build.

### 4. One new type token for the headline

The design system's largest size is `display` (28/34), meant for auth headings. A landing hero at 28 px on a 1440 px screen reads as a form title. Add `text-hero`: 2.5rem / 2.875rem, −0.025em, 600, used from 768 px up (mobile keeps `display`). Documented in design system 5.2 and `DESIGN.md`. No other new value.

### 5. Layout

- The page is its own scroll container under the preview banner: `flex-1 min-h-0 overflow-y-auto bg-canvas` (design system 7.2), like `AuthShell`.
- Header: 64 px, wordmark left, "Log in" (ghost) and "Try the demo" (light key) right; 16 px gutter under 768 px, 24 px above. Not sticky (no shadow on scroll to manage).
- Content max width 1152 px, centered. Hero: centered text (`text-balance`, max 640 px), buttons in a row that wraps, then the board frame full width.
- Feature blocks: one column under 1024 px; from 1024 px, two columns (text 5/12, screen 7/12), alternating sides. 96 px between blocks on desktop, 64 px on mobile.
- "How it is built": a `surface` panel (`rounded-3xl`, `shadow-panel`) with three items in a 1 / 3 column grid and two repository links as light keys with the `Github`-free `ArrowUpRight` icon (lucide removed brand icons).
- Footer: `caption` `ink-muted`, a `line` rule above.
- The page never scrolls sideways at 375 px (design system 15.3).

### 6. Copy (PRD 17.3: sentence case, active voice, no exclamation marks)

- Hero: "A calm Kanban board for small teams." Sub: "Create a project, invite your team, and move tasks from backlog to done. Every member has a role, so everyone sees what they can change." Under the buttons (`caption`): "The demo logs you in as Alice, with sample projects and tasks."
- Board (the mid-drag capture, so it does not repeat the hero; a row of the four status lamps with labels under the text): "Drag tasks across the board" / "Four lanes, from Backlog to Done. Drag a card to change its status, or add a task at the bottom of a lane. Filters and search narrow the board in place."
- Drawer: "Every detail in one drawer" / "Open a task to edit its title and description, set the status and assignee, and tick off subtasks. The board stays in view behind it."
- Members: "Roles for every member" / "Owners, admins and members each see only the actions they can take. Add people by email and change a role at any time."
- Build block title "How it is built", sub "For technical reviewers: the choices behind the app." Items: "Next.js 16 and React 19" ("App Router with static pages for the public routes. TanStack Query holds the server state, with optimistic updates on the board."); "A typed API contract" ("The client is generated from the API's OpenAPI spec, so a breaking backend change fails the build, not the user."); "Measured Core Web Vitals" ("Real-user LCP, INP and CLS from every deploy, checked against budgets for each route."). Links: "Frontend on GitHub", "API on GitHub".
- Footer: "Built by Mohaymen Rafi." with a link "mhrafi.dev".
- Error toast: the API error message, else "We could not start the demo. Try again."

### 7. Motion: one load sequence and a scroll reveal

Added after review. The page is a first-visit surface, so it may have one orchestrated moment (emil-design-eng: rare views can carry delight).

- **Hero entrance**, once per load: the headline, the paragraph, the buttons, the note and the board fade in and rise (`animate-rise`: 600 ms, `--ease-out`, 12 px; the board 24 px), each 60 ms after the one before. Only opacity and transform change, so nothing shifts and input works at once.
- **Scroll reveal** on the feature text, the feature screens and the build panel (`reveal-on-scroll`): the same keyframes, driven by `animation-timeline: view()` over `cover 0%` to `cover 25%`. The range is a share of the viewport plus the element, so short text blocks do not snap in. It needs no script and stays a Server Component. Browsers without scroll timelines (Firefox today) show the blocks at rest (`@supports`).
- **Reduced motion:** `--rise-distance` is 0, so only the fade is left (design system 9.3 rule 5).
- No hover motion on the screens: they are not interactive.
- Measured in headless Chrome with a cold cache: LCP equals FCP (about 40 ms on desktop; about 550 ms with 4x CPU throttling and slow 4G), and CLS is 0 with and without reduced motion.

## Skills

- `frontend-design` and `impeccable`: one clear hierarchy, product screens carry the page, no decoration.
- `emil-design-eng`: keys press 1 px over 120 ms (already in `Button`). The page is seen rarely, often once, so it may have one load sequence (decision 7). Use a strong ease-out for entering, never start from nothing (12 to 24 px and a fade, never `scale(0)`), use short staggers, and never block input.
- `vercel-react-best-practices`: Server Components by default; the client island imports only the mutation; no barrel imports.
- `web-design-guidelines`: one `h1`, `h2` per block, landmarks (`header`, `main`, `footer`), link text that says where it goes, external links with `rel="noreferrer"`.

## Risks / Trade-offs

- [The hidden hero image downloads too] → Accepted (one WebP, ~100–200 KB at the served size); it keeps the visible one early without JS.
- [Screenshots go stale as the UI changes] → The capture script makes a refresh one command.
- [Pressing "Try the demo" while logged in switches the account] → Accepted; the page must not check the session.
