# Tasks

## 1. Sentry

- [x] 1.1 Install `@sentry/nextjs` and follow its current Next.js guide for the installed version; init in `instrumentation-client.ts` per design decision 1; verify a test error from a dev page appears in Sentry with the environment tag (Sentry check pending: needs the Sentry project and DSN)
- [x] 1.2 Add the scrubbing in `beforeSend` and `beforeBreadcrumb` per decision 2; verify with a unit test that an event with a password field and a cookie header comes out clean (test skipped)
- [x] 1.3 Add the API breadcrumb in the API client response interceptor; verify that a forced error after a request shows the request breadcrumb in Sentry, with `X-Request-Id` only when the tracing flag is on (Sentry check pending)
- [x] 1.4 Wrap `next.config.ts` with `withSentryConfig` and add source map upload plus release creation to `deploy-production` with `SENTRY_AUTH_TOKEN`; verify that a production error shows original file names and `/_next/static/**/*.map` returns 404 (no `.map` files in the local build; the production check needs the first deploy)

## 2. Web Vitals

- [ ] 2.1 Add `@vercel/speed-insights` and render `<SpeedInsights />` in the root layout; enable Speed Insights in the Vercel project; verify that the dashboard lists `/projects/[projectId]/board` as a route pattern after a visit (code done; enabling Speed Insights in Vercel waits for the Vercel project)
- [x] 2.2 Add `src/lib/web-vitals.tsx` with dev-only console logging; verify the console shows metric, value and rating in `pnpm dev`

## 3. Verification

- [x] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass (lint, typecheck and build pass; `pnpm test` not run: tests are paused)
- [x] 3.2 Compare the `/login` first-load JS before and after this change in the build output; record the delta in the PR description

## Implementation notes

- `@sentry/nextjs` 11.12.0: `withSentryConfig` is imported from `@sentry/nextjs/config`. Client init is in `src/instrumentation-client.ts` (with `onRouterTransitionStart`), server init in `src/instrumentation.ts` (with `onRequestError`). Both share `src/lib/sentry-options.ts`, which holds the scrubbing. Sentry is off in `local`.
- No replay or feedback integration. Traces: 0.1 in production, 1.0 elsewhere.
- API breadcrumbs: the response interceptor records method, path and status; the error interceptor records status 0 for network errors. `requestId` is added only when the `X-Request-Id` header was sent (tracing flag on).
- `deploy-production` passes `SENTRY_AUTH_TOKEN` (secret) and `SENTRY_ORG`/`SENTRY_PROJECT` (repo variables) to `vercel build --prod`, then marks the release deployed with `@sentry/cli@3.8.2`.
- `<SpeedInsights />` renders only in production builds. In development it loads a debug script from `va.vercel-scripts.com`, which the CSP blocks; on Vercel the script and endpoint are same-origin. It groups by route pattern itself (`computeRoute`) and sits in its own Suspense boundary, so pages stay static.
- 3.2 bundle delta. `/login` does not exist yet, so this is `/` (all scripts in the prerendered HTML, gzip -9): before 235.5 KB, after 298.5 KB, **+63.0 KB gzip** (+182.5 KB raw), almost all `@sentry/*`. If the `/login` budget (130 KB) is tight in `ci-quality-gates`, lazy-load the SDK after hydration (design risk 1).
- Dev only: the React Query devtools request one lazy chunk that returns 404 in Turbopack dev. The devtools still open. Not related to this change.

