# Tasks

## 1. Highlight

- [ ] 1.1 Implement `highlight-store.ts` with per-id subscriptions and rAF scheduling per design decision 1; verify unit tests with fake timers
- [ ] 1.2 Connect `TaskCard` to the store and add the glow layer and the actor avatar from decision 2, including reduced motion; verify an RTL test of the attribute and the avatar, and a manual check that only one card re-renders (React Profiler) and that only `opacity` animates (DevTools Animations panel)

## 2. Glide

- [ ] 2.1 Implement `flip.ts` (`captureRects` with each card's lane, `useFlip`) per design decision 5 with the skip rules; verify unit tests with mocked rects for the offset math, the 1 px threshold, new cards, lane changes and each skip rule, including the visibility rule
- [ ] 2.2 Register the `beforeRemoteTaskChange` capture in `Board`, add `data-task-id` to cards and run `useFlip` in `Column`; verify with two browsers that a remote change slides the cards within a lane, that the dragging user sees no second slide, and that the Performance panel shows no layout shift for the move
- [ ] 2.3 Add the flight layer and the lane-change flight per decision 5; verify with two browsers that a card moving from To do to Done flies across the board unclipped, that it does not fly when Done is scrolled down, and that a scroll during the flight ends it at once
- [ ] 2.4 Check the glide at 4× slower animation speed and with reduced motion; verify that the moving card, its neighbors and the glow stay in sync, and that reduced motion applies the change instantly

## 3. Announcements

- [ ] 3.1 Implement `announcer.ts` with the 2-second flush and summary rule; verify unit tests for single, burst and the sentence texts
- [ ] 3.2 Render `LiveAnnouncer` in the board and feed it from `onRemoteTaskChange`; verify an RTL test of the live region text

## 4. Conflict notice

- [ ] 4.1 Add conflict detection to the title and description fields per decision 4; verify RTL tests that a remote change while editing keeps local text and a remote status change still applies
- [ ] 4.2 Build `ConflictNotice` with "Show latest"; verify an RTL test that it replaces the field and closes

## 5. Verification

- [ ] 5.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 5.2 Manual with two browsers: watch the highlight; turn on reduced motion and watch again; use VoiceOver to hear an announcement; type in a description while the other browser edits it and check the notice
