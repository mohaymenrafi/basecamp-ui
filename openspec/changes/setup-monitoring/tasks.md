# Tasks

## 1. Sentry

- [ ] 1.1 Install `@sentry/nextjs` and follow its current Next.js guide for the installed version; init in `instrumentation-client.ts` per design decision 1; verify a test error from a dev page appears in Sentry with the environment tag
- [ ] 1.2 Add the scrubbing in `beforeSend` and `beforeBreadcrumb` per decision 2; verify with a unit test that an event with a password field and a cookie header comes out clean
- [ ] 1.3 Add the API breadcrumb in the API client response interceptor; verify that a forced error after a request shows the request breadcrumb in Sentry, with `X-Request-Id` only when the tracing flag is on
- [ ] 1.4 Wrap `next.config.ts` with `withSentryConfig` and add source map upload plus release creation to `deploy-production` with `SENTRY_AUTH_TOKEN`; verify that a production error shows original file names and `/_next/static/**/*.map` returns 404

## 2. Web Vitals

- [ ] 2.1 Add `@vercel/speed-insights` and render `<SpeedInsights />` in the root layout; enable Speed Insights in the Vercel project; verify that the dashboard lists `/projects/[projectId]/board` as a route pattern after a visit
- [ ] 2.2 Add `src/lib/web-vitals.tsx` with dev-only console logging; verify the console shows metric, value and rating in `pnpm dev`

## 3. Verification

- [ ] 3.1 Run `pnpm lint`, `pnpm typecheck`, `pnpm test --run`, `pnpm build`; all pass
- [ ] 3.2 Compare the `/login` first-load JS before and after this change in the build output; record the delta in the PR description
