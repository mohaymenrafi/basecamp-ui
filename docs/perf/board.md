# Board measurements (`board-performance-p1`)

Data for the "Lazy drawer with preload" and "Board responsiveness" studies (PRD 18.1.9).
Script: [`board-measure.mjs`](board-measure.mjs).

## Method

- Build: production (`pnpm build`, `pnpm start -p 3001`). "Before" is `main` at
  `bf4d2e6`; "after" is the `perf/board-performance-p1` branch.
- API: the backend in Docker on the same machine, seeded. The script creates
  "Perf board" for alice with 100 tasks (25 per column) the first time it runs.
- Browser: headless Chrome on an Apple Silicon Mac over the DevTools protocol, with a
  fresh profile and the HTTP cache cleared before each load. 1440 × 900.
- Throttled profile: 4× CPU slowdown, 150 ms round trip, 1.6 Mbps down, 750 kbps up
  (the mobile profile of [`measure.mjs`](measure.mjs)). Unthrottled: no slowdown.
- Each run loads the board, waits 12 s, hovers the first card for 600 ms, then clicks it.
  - **JS transferred:** the `transferSize` of every script on the board load
    (compressed bytes, before the hover).
  - **First open, interaction:** the longest event duration of the click (what INP
    takes for that interaction).
  - **First open, to title:** the time from the click until the drawer's title is
    in the DOM.
- 5 runs per profile; the tables show the median.

## Lazy drawer with preload (PERF-23)

The drawer moved out of the board and list page bundles into its own chunk (31.5 KB,
10.4 KB gzipped). Cards start loading it on pointer enter, focus and pointer down. Once
the code is there, the drawer mounts closed, so the click only opens it.

| Throttled                 | Before (`bf4d2e6`) | After  |
| ------------------------- | ------------------ | ------ |
| JS transferred            | 525 KB             | 521 KB |
| First open, interaction   | 88 ms              | 80 ms  |
| First open, to title      | 97 ms              | 87 ms  |

| Unthrottled               | Before | After  |
| ------------------------- | ------ | ------ |
| JS transferred            | 525 KB | 521 KB |
| First open, interaction   | 40 ms  | 40 ms  |
| First open, to title      | 47 ms  | 49 ms  |

Measured on 2026-12-11 (UTC: 21:50 before, 21:56 after).

### Reading the results

- The first open on the throttled profile is about 10 ms faster on both measures.
  Unthrottled it is the same within noise. All values stay far under the 200 ms INP
  limit.
- The board load saves only 4 KB transferred, less than the drawer chunk's
  10.4 KB gzipped. Shared code the drawer uses (dialogs, form parts, Radix) stays in
  the board bundle because other parts of the board use it too.
- A first version mounted the drawer only on the click. It cut the click's
  interaction to 32 ms, but the title took 118 ms, because `next/dynamic` resolves a
  frame later and the sheet mounted from scratch. Mounting it closed once the preload
  finishes fixed that.

## Prefetch on hover and focus (PERF-17)

Hovering or focusing a project card or a sidebar project row starts the three board
queries: `GET /projects/:id`, `GET /projects/:id/tasks?limit=100&sort=-updatedAt` and
`GET /projects/:id/members`. A second hover while the data is fresh (30 s
`staleTime`) sends no request. Checked in the browser on 2026-12-11.

## Column renders (PERF-21)

Open. It needs a socket update in one column, and the socket server (BE-18) is not
built yet.

## Budget

The board route's 230 KB first-load budget is not met: 521 KB of JavaScript is
transferred on load. This total counts every script, including the Next.js runtime,
React, Sentry and Speed Insights. The budget needs a decision, as for the 130 KB auth
budget (see the roadmap's open checks).
