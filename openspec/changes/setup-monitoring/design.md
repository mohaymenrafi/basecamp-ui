# Design

## Context

Next.js 16 supports `instrumentation-client.ts` for client-side setup (see `node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/instrumentation-client.md`). Read the current `@sentry/nextjs` setup guide for the installed version, because its file layout changes between majors.

## Goals / Non-Goals

**Goals:**
- Small bundle cost: errors and tracing only.
- One place to scrub data.

**Non-Goals:**
- Lab performance tooling and the `?vitals=debug` attribution mode (PERF-03 is in `perf-case-study`).
- Server error monitoring beyond what the SDK sets up by default: the web server only renders static shells.

## Decisions

### 1. Client init in `instrumentation-client.ts`
Init with `dsn` from `env`, `environment: env.NEXT_PUBLIC_APP_ENV`, `release` from `VERCEL_GIT_COMMIT_SHA` (exposed at build time through `withSentryConfig` or `NEXT_PUBLIC_SENTRY_RELEASE`), `tracesSampleRate: env === "production" ? 0.1 : 1.0`, `sendDefaultPii: false`, and no replay integration. Leave the DSN empty in local to turn sending off (`enabled: env !== "local"`).

### 2. Scrubbing in `beforeSend` and `beforeBreadcrumb`
Delete `request.data`, `request.cookies`, `request.headers.cookie`, and any `extra` or breadcrumb data key that matches `/password/i`. Fetch breadcrumbs keep only method, URL path, status and `x-request-id`.

### 3. Request-id breadcrumb from the API client
The `setup-api-client` response interceptor calls `Sentry.addBreadcrumb({ category: "api", data: { method, path, status, requestId } })`. Import Sentry's `addBreadcrumb` only. Run it after the response, not on the critical path, with `queueMicrotask` (PERF-24).

### 4. Source maps
`withSentryConfig` with `sourcemaps.deleteSourcemapsAfterUpload: true` and `authToken` from `SENTRY_AUTH_TOKEN` in CI only. The upload runs during `vercel build --prod` in `deploy-production`, and the release is finalized after deploy.

### 5. Speed Insights route grouping
Render `<SpeedInsights />` from `@vercel/speed-insights/next` in the root layout. That component groups by the Next.js route pattern automatically. Check this in its docs, and if needed pass `route` from `useSelectedLayoutSegments`. It loads after hydration (vercel-react-best-practices `bundle-defer-third-party`).

### 6. Dev vitals reporter
`WebVitals` is a client component with `useReportWebVitals(metric => console.log(...))`, rendered only when `NODE_ENV === "development"` so that production pays nothing.

## Risks / Trade-offs

- [Sentry adds bundle weight to the `/login` budget (130 KB)] → No replay, no feedback widget. Measure with the bundle analyzer in `ci-quality-gates`, and lazy-load the SDK after hydration if the budget is tight.
- [The CSP blocks Sentry in another region] → The CSP from `setup-foundation` already allows `*.ingest.sentry.io` and `*.ingest.de.sentry.io`. Confirm the DSN host.
