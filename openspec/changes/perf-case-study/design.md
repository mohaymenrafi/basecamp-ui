# Design

## Context

Measurement notes already exist from `board-filters`, `board-drag-quick-add`, `task-drawer-edit` and `board-performance-p1` in `docs/perf/`. Speed Insights is running. Lighthouse CI was dropped (owner decision, 2026-12-09), so lab numbers come from Lighthouse runs in Chrome DevTools. The owner chose to build optimized versions directly, so the "before" numbers for PERF-12 and PERF-20 to PERF-22 do not exist yet.

## Goals / Non-Goals

**Goals:**
- Honest, reproducible numbers with method and date.
- A README that reads like a product page, not a template (frontend-design writing guidance: plain, specific, active voice).

**Non-Goals:**
- New optimizations. This change measures and reports.

## Decisions

### 1. Debug mode
`WebVitalsDebug` is a client component rendered only in development. When `searchParams.get("vitals") === "debug"`, it runs `import("web-vitals/attribution")` and registers `onLCP`, `onINP` and `onCLS` with `reportAllChanges: true`, logging `attribution` fields in `console.table`. `process.env.NODE_ENV` guards it, so it is tree-shaken from production.

### 2. Measuring "before" on throwaway branches
- `perf/before-waterfall`: make `AuthGate` render `null` until `/me` resolves. Measure LCP on `/projects` (Lighthouse mobile, 3 runs, median) and the request waterfall (a DevTools screenshot).
- `perf/before-board`: remove `memo`, the column `select` and `useDeferredValue`. Measure INP for typing in search and for a drag, with 100 cards at 4× CPU throttle.
- The drawer before and after already exists from `board-performance-p1`.
Delete each branch after measuring, and link the PR that added the optimization.

### 3. Field data
Use the app on a phone and a laptop for a week. Then read the p75 values per route from Speed Insights and note the sample size (PRD 18.1.2 known limit).

### 4. README structure
Title and one-line summary → the link preview image from `brand-identity` as the hero → live link and "Try the demo" → real-time video → features → architecture (three small diagrams: data path, contract pipeline, real-time flow; reuse the PRD mermaid sources) → Performance → Running locally → Testing → Deploy and rollback → Incidents. Sentence case, no emoji headings, no badges wall.

## Risks / Trade-offs

- [Field data is too thin] → State the sample size, and lead with lab data, as the PRD allows.
