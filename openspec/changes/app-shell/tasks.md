# Tasks

## 1. Shell

- [x] 1.1 Build `AppShell` with compound parts and the grid layout per design decisions 1 and 2; render it in `(app)/layout.tsx` inside `AuthGate`; verify that the shell renders on `/projects` before `/users/me` resolves (the shell is in the prerendered HTML of `/projects`, so it shows before `/users/me` resolves; measured 248 px sidebar, 52 px topbar, no page scroll at 1280 px)
- [x] 1.2 Build `Topbar` with the wordmark, the fixed 112 px status slot and the theme slot; verify that the slot width stays the same when text is injected in a test (test skipped; in the browser the account trigger stayed at the same x for an empty, "Live" and "Reconnecting…" status)
- [x] 1.3 Build `AccountMenu` (username, email, Account, Log out) using `useLogout`; verify RTL keyboard tests (Enter opens, arrows move, Escape closes, focus returns) and that Log out navigates to `/login` (test skipped; checked in the browser: Enter opens with no scale-in, arrows move, Escape closes and focus returns to the avatar; Log out sends `POST /users/logout` and lands on `/login`)
- [x] 1.4 Build the `Sidebar` frame with the "Projects" and "Project" section slots and the active-item style; verify against design decision 3 that selecting an item changes no text width (compare the label's width before and after) and that the focus ring is not clipped (checked in `projects-list-create`: selecting "Website Redesign" left every label width the same, for example 112.14 px before and after; the inset focus ring shows on all four sides of a sidebar row)
- [x] 1.5 Build `PageHeader` and `DocumentTitle`; verify an RTL test that the title is "Board · Alpha · Project Camp" (test skipped; `documentTitle("Board", "Alpha")` gives "Board · Alpha · Project Camp")
- [x] 1.6 Add `robots: { index: false, follow: false }` metadata to `(app)/layout.tsx`; verify that the HTML of `/projects` has the noindex meta tag (`.next/server/app/projects.html` has `<meta name="robots" content="noindex, nofollow"/>`)

## 2. Error screens

- [x] 2.1 Add `src/app/not-found.tsx` with PRD copy; verify that `/projcts` shows it (checked in the browser: 404 status, PRD copy)
- [ ] 2.2 Add `src/app/(app)/error.tsx` with Sentry capture, Reload and "Go to projects"; verify with a temporary throwing page that the screen shows and Sentry receives the event in a preview build (open: the screen shows inside the shell and Reload recovers, checked with a temporary throwing page; Sentry is disabled when `APP_ENV` is `local`, so receipt needs a preview build)
- [x] 2.3 Add `src/app/global-error.tsx`; verify that `pnpm build` passes

## 3. Verification

- [x] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass (lint, typecheck and build pass; tests skipped: tests are paused)
- [ ] 3.2 Check the shell at 1280 px and 1440 px with the keyboard only (tab order: wordmark, sidebar, status, account menu, content), under reduced motion (no menu scale), and in a preview build (banner visible, no page scrollbar); run the design QA checklist (design system section 15) (open: checked at 1280 px; the keyboard-opened menu has no animation. Tab order checked in `projects-list-create` at 1440 px: wordmark → sidebar projects → "New project" → project links → account menu → content; the status slot has nothing focusable yet. Not done: a preview build with the banner, and the full QA checklist)
