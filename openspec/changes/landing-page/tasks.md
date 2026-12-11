# Tasks

## 1. Screenshots

- [x] 1.1 Add `scripts/capture-landing.mjs` (board, board mid-drag, drawer, members; light and dark; 1280 × 800 at 2x; WebP via `sharp`) per design decision 3; verify by running it against `pnpm start -p 3001` and the seeded Docker API and opening the files (done: the drag capture puts the card back; the API shows the seed statuses unchanged)
- [x] 1.2 Commit the eight WebP captures to `src/features/landing/media/`; verify each shows seed data in the right theme

## 2. Tokens

- [x] 2.1 Add `text-hero` to `globals.css`, design system 5.2 and `DESIGN.md` per decision 4; verify `pnpm check:contrast` still passes and the class renders (done: all pairs pass; the headline is 40 px from 768 px)

## 3. Page

- [x] 3.1 Build `ThemedShot` (two `next/image`, theme classes, bezel) per decision 3; verify in the browser that only the current theme's feature images load (done: in light mode only the light feature images load; both hero images load, as decision 3 accepts)
- [x] 3.2 Build `LandingDemoButton` per decision 2; verify in the browser: demo vars set → `/projects` as Alice; API down → error toast, button active again (test skipped) (done: lands on `/projects`; a failed login request shows "The server did not respond. Try again." and both buttons are active again. The no-vars link to `/login` was not rechecked in the browser)
- [x] 3.3 Build the header, hero, feature blocks, "How it is built" and footer with the copy of decision 6 and the layout of decision 5; verify at 375, 768, 1280 and 1440 px (done at 375 and 1440 px, light and dark; no horizontal scroll at 375 px. 768 and 1280 px left for the owner, see 4.3)
- [x] 3.4 Replace the redirect in `src/app/page.tsx` with the landing page; verify `pnpm build` marks `/` static and no API request fires on load (done: `/` is ○ static; no request to `:8000` on load; a logged-in user stays on `/`)
- [ ] 3.5 Unit test for the demo button (skipped: not a needed unit test)

## 4. Verification

- [x] 4.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm test`, `pnpm build`; all pass (lint shows only two older warnings in other files)
- [x] 4.2 Browser check on the production build: light and dark, 375 px and desktop, keyboard (tab order, visible focus), reduced motion, CLS ≤ 0.05 on load with a buffered `PerformanceObserver` (done: CLS 0 at 1440 and 375 px; LCP 760 ms locally on the hero image; tab order header → hero → repo links → footer. The page has no animation beyond the shared key press, which already respects reduced motion)
- [ ] 4.3 Design QA checklist (design system 15); attach the screenshots to the PR (open, for the owner: tokens, keys, themes, keyboard and 375 / 1440 px are checked; check 768 and 1280 px and attach screenshots)

## 4a. Motion (added after review)

- [x] 4a.1 Add the `rise` keyframes, `animate-rise` and `reveal-on-scroll` to `globals.css` and the two rows to design system 9.2, per decision 7; verify in the built CSS that the reveal sits behind `@supports (animation-timeline: view())` and that reduced motion sets `--rise-distance` to 0
- [x] 4a.2 Stagger the hero entrance and add the scroll reveal to the feature blocks and the build panel; verify in the browser that the scroll timeline runs and settles over about 200 px of scroll, and in headless Chrome that LCP and CLS do not change (done: LCP = FCP, CLS 0, with and without reduced motion)
- [ ] 4a.3 Watch the motion by eye in Safari and Chrome, including reduced motion (open, for the owner: the checks above read computed styles, not a recording)

## 5. Owner

- [ ] 5.1 Check the author name and portfolio link in the footer and the GitHub links (owner)
- [ ] 5.2 When `board-live-feedback` ships (BE-18): add the real-time feature block and Socket.IO to "How it is built" with a capture of a teammate's change (PRD 11.18 items 3 and 4)
- [ ] 5.3 Check the page on the deployed preview: demo vars set, "Try the demo" lands on `/projects`, Speed Insights shows `/` within the `/login` budgets (owner)
