# Tasks

## 1. CI check

- [x] 1.1 Add `.github/workflows/ci.yml` with the `check` job (including `pnpm check:contrast`) and concurrency per design decision 5; verify that a PR shows the `check` run passing
- [x] 1.2 Add `.env.ci` with dummy public values used by the `check` build; verify `pnpm build` passes with only `.env.ci`

## 2. Deploys

- [x] 2.1 Create the Vercel project, set `vercel.json` `git.deploymentEnabled: false`, and add `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` as GitHub secrets; verify a push does not trigger a Vercel Git build
- [x] 2.2 Set the per-environment `NEXT_PUBLIC_*` vars in Vercel (Preview: `APP_ENV=preview`; Production: `APP_ENV=production`, production API and socket URLs); verify `vercel env ls`
- [x] 2.3 Add the `deploy-preview` job with the upserted PR comment; verify that a test PR gets exactly one comment with a working URL
- [ ] 2.4 Add the `deploy-production` job on `main` after `check` in the `production` environment; verify a merge deploys
- [ ] 2.5 Add the `camp.mhrafi.dev` domain in Vercel and the CNAME at the registrar; verify `https://camp.mhrafi.dev` serves the app over HTTPS (open: the domain is on the Vercel project; the Porkbun CNAME is not added yet)

## 3. Preview banner

- [x] 3.1 Implement the preview banner per design decision 4 and render it in the root layout; verify that a preview deploy shows it and production does not, and that a page with the banner has no vertical page scrollbar at 1280 × 720

## 4. Repository rules and docs

- [ ] 4.1 Turn on branch protection on `main`: squash merge only, required `check`; verify that a PR with a failing check cannot merge (open: squash-only merging is set; branch protection needs GitHub Pro for a private repo, so the required `check` is not enforced)
- [x] 4.2 Write `docs/deploy.md` (environments, env vars, DNS, branch rules, rollback steps from PRD 20.7) and add an empty "Incidents" section to the README; verify the file lists the three rollback steps

## 5. Verification

- [ ] 5.1 Run the full flow once: open a PR, see `check` and the preview comment, merge, see production update at `camp.mhrafi.dev`

## Implementation notes

- Repo side is done: `.github/workflows/ci.yml` (`check`, `deploy-preview`, `deploy-production`), `.env.ci`, `vercel.json`, the preview banner, `docs/deploy.md` and the README "Incidents" section.
- `check` does not run `pnpm test --run`: tests were paused by owner decision at the time. The step is commented out, ready to turn back on. It also runs `pnpm format:check`.
- The Vercel CLI is pinned (`vercel@65.12.1`) and run with `pnpm dlx`.
- 3.1 was checked with a local dev server and `NEXT_PUBLIC_APP_ENV=preview`: the banner shows (32 px), there is no page scrollbar at 1280 × 720, and the `local` build HTML has no banner. Check once more on the first real preview deploy.
- The README boilerplate from create-next-app was replaced with a short project README that holds the "Incidents" section.
- 2026-11-14: Vercel project `project-camp-ui` created (Next.js, Node 22.x, no Git connection), Preview and Production env vars set (the Sentry DSN is still the placeholder), `camp.mhrafi.dev` added. `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` and the `production` environment are in GitHub. `VERCEL_TOKEN` is set. The first `deploy-preview` run passed on PR #8 and posted one comment with the preview URL.
- The domain moved from `mhabdullah.com` to `mhrafi.dev` (PRD 1.4.2).
- `deploy-production` skips the Sentry deploy marker until `SENTRY_AUTH_TOKEN` is set.
- Open tasks (2.4, 2.5, 4.1, 5.1) need the Vercel account, GitHub repo settings, DNS at the registrar and a test PR. Until the Vercel secrets exist, `deploy-production` fails on pushes to `main`.

