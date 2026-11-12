# Proposal

## Why

After the first deploy, the owner must see browser errors with readable stack traces and real-user Web Vitals for each route. Performance is a tracked product requirement (D-13), and an error boundary that "recorded the error" (11.16) needs a real recorder. Adding monitoring before the features means the first production bug is already visible.

## What Changes

- Add `@sentry/nextjs` for errors and tracing only, with no Session Replay (PERF-41). Traces are sampled at 10 % in production (NFR-20). Each event is tagged with the release (git SHA) and the environment (NFR-18). Request bodies, cookies and password fields are scrubbed (NFR-16).
- Upload source maps and create the Sentry release in `deploy-production`.
- Add Vercel Speed Insights to the root layout, grouped by route pattern (PERF-01).
- Add `src/lib/web-vitals.tsx` with `useReportWebVitals`, which logs metric, value and rating to the console in development (PERF-02).
- Add a Sentry breadcrumb for each API request with method, path and status, plus its `X-Request-Id` once the tracing headers are on (NFR-19; the headers wait for BE-15, see `setup-api-client`).

PRD IDs covered: PERF-01, PERF-02, PERF-41, NFR-16, NFR-18, NFR-19 (breadcrumb), NFR-20.

Backend dependencies: none.

Changes that must be applied before this one: `setup-foundation`, `setup-api-client`, `setup-ci-deploy`.

## Capabilities

### New Capabilities
- `observability`: How the web app reports errors and real-user performance data, and what it must never send.

### Modified Capabilities
<!-- none -->

## Impact

- New dependencies: `@sentry/nextjs`, `@vercel/speed-insights`.
- New files: `instrumentation-client.ts`, `instrumentation.ts`, `sentry.*.config.ts` as needed by the installed SDK version, `src/lib/web-vitals.tsx`.
- `next.config.ts` is wrapped with `withSentryConfig`. CSP `connect-src` already allows the Sentry ingest host.
- CI secret `SENTRY_AUTH_TOKEN` is used by `deploy-production`.
