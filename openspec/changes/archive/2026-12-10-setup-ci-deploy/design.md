# Design

## Context

PRD 20.4 gives the workflow outline, and D-04 makes GitHub Actions the only deployer. P1 jobs (e2e, lighthouse, contract-drift, smoke) come later in `ci-quality-gates`, so this change wires only P0 jobs and leaves `needs:` easy to extend.

## Goals / Non-Goals

**Goals:**
- A pipeline that later changes extend without rewriting.
- Reproducible builds: `vercel build` in CI, `vercel deploy --prebuilt`.

**Non-Goals:**
- Sentry release and source maps. `setup-monitoring` adds them to `deploy-production`.
- E2E, Lighthouse, drift and smoke jobs.

## Decisions

### 1. Prebuilt deploys
`vercel pull --yes --environment=<env>`, then `vercel build [--prod]`, then `vercel deploy --prebuilt [--prod]`. The build that CI checked is the build that ships. Alternative: Vercel's own Git builds. Rejected by D-04.

### 2. Env vars live in Vercel
`NEXT_PUBLIC_*` values are set per environment in the Vercel project, and `vercel pull` brings them into the CI build. `NEXT_PUBLIC_APP_ENV` is `preview` for Preview and `production` for Production. The `check` job builds with a committed `.env.ci` of safe dummy public values, so that `env.ts` validation passes without secrets.

### 3. Preview URL comment
Use `actions/github-script` to upsert one comment (find the comment by a hidden marker, then update it) so that pushes do not stack comments.

### 4. Preview banner
A server component in the root layout reads `env.NEXT_PUBLIC_APP_ENV` at build time and renders a 32 px bar in normal flow at the top. It uses the caution look from `docs/design-system.md` section 11 (Notice): `caution-subtle` background, a 1 px `line` bottom border, `ink` text in `small`, and a 16 px `TriangleAlert` icon in `status-progress`, centered. Because it is in the static HTML from the first paint, it causes no layout shift. It is not dismissible: the message matters for every page.

The root `body` is a `100dvh` flex column, and every page area below the banner fills the rest with `flex-1 min-h-0` (design system 7.2). So the banner pushes nothing off screen and never adds a page scrollbar. `app-shell` follows the same rule.

### 5. Concurrency and caching
`concurrency: { group: ${{ github.workflow }}-${{ github.ref }}, cancel-in-progress: true }`. `pnpm/action-setup@v4` with the version taken from `packageManager`, and `actions/setup-node@v4` with `cache: pnpm` and Node 22.

## Risks / Trade-offs

- [`deploy-production` runs on the push to `main` with no human gate] → The `production` environment can get required reviewers later if needed.
- [Wrong DNS breaks the cookie plan (8.2)] → `docs/deploy.md` lists the exact CNAME, and the verification task checks that the cookies work on the custom domain.
- [Secrets in fork PRs] → Preview deploy runs only for PRs from the same repo (`github.event.pull_request.head.repo.full_name == github.repository`).
