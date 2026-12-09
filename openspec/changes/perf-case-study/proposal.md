# Proposal

## Why

Performance is a product feature of this project (D-13), and the README must prove it with numbers (18.1.9). The README is also the first thing a reviewer reads, so it must explain the product, show the real-time demo, and get them to "Try the demo" in under 2 minutes (Goal 4).

## What Changes

- Add the `?vitals=debug` mode in development: it loads the `web-vitals/attribution` build and logs the LCP element, the INP target and its phases, and the CLS sources.
- Write the README: product summary, a "Try the demo" link, a screen recording of the real-time demo (two browsers, recorded by hand: there are no E2E tests), the architecture overview (data path, contract pipeline, real-time), a "Performance" section, the demo-password note, and the "Incidents" section.
- The Performance section has a table (route, LCP, INP, CLS, Lighthouse score; lab and field p75 with dates) and three studies, each with before, change, after and a PR link: waterfall removal (PERF-12), board responsiveness (PERF-20 to PERF-22), and lazy drawer with preload (PERF-23). It also has screenshots of a Lighthouse report and of the Speed Insights dashboard.
- Because the optimized versions were built directly, measure each "before" on a throwaway branch that reverts the optimization. The branch is never merged.

PRD IDs covered: PERF-03, 18.1.9, 1.2 Goal 4, 20.2 (README demo note), 20.7 (Incidents section), 19 (real-time video in README, recorded by hand).

Backend dependencies: BE-12 (demo account).

Changes that must be applied before this one: `ci-quality-gates`, `board-performance-p1`. This is the last change: after it, P1 ("portfolio complete") is done.

## Capabilities

### New Capabilities
- `performance-reporting`: How performance is diagnosed in development and reported with evidence in the README, together with the reviewer-facing project overview.

### Modified Capabilities
<!-- none -->

## Impact

- New dependency: `web-vitals` (dev-time dynamic import only).
- New files: `src/lib/web-vitals-debug.ts`, `docs/perf/*.md`, `docs/media/*`. Rewrites `README.md`.
