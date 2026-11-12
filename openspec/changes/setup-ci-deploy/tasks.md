# Tasks

## 1. CI check

- [ ] 1.1 Add `.github/workflows/ci.yml` with the `check` job (including `pnpm check:contrast`) and concurrency per design decision 5; verify that a PR shows the `check` run passing
- [ ] 1.2 Add `.env.ci` with dummy public values used by the `check` build; verify `pnpm build` passes with only `.env.ci`

## 2. Deploys

- [ ] 2.1 Create the Vercel project, set `vercel.json` `git.deploymentEnabled: false`, and add `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` as GitHub secrets; verify a push does not trigger a Vercel Git build
- [ ] 2.2 Set the per-environment `NEXT_PUBLIC_*` vars in Vercel (Preview: `APP_ENV=preview`; Production: `APP_ENV=production`, production API and socket URLs); verify `vercel env ls`
- [ ] 2.3 Add the `deploy-preview` job with the upserted PR comment; verify that a test PR gets exactly one comment with a working URL
- [ ] 2.4 Add the `deploy-production` job on `main` after `check` in the `production` environment; verify a merge deploys
- [ ] 2.5 Add the `camp.mhabdullah.com` domain in Vercel and the CNAME at the registrar; verify `https://camp.mhabdullah.com` serves the app over HTTPS

## 3. Preview banner

- [ ] 3.1 Implement the preview banner per design decision 4 and render it in the root layout; verify that a preview deploy shows it and production does not, and that a page with the banner has no vertical page scrollbar at 1280 × 720

## 4. Repository rules and docs

- [ ] 4.1 Turn on branch protection on `main`: squash merge only, required `check`; verify that a PR with a failing check cannot merge
- [ ] 4.2 Write `docs/deploy.md` (environments, env vars, DNS, branch rules, rollback steps from PRD 20.7) and add an empty "Incidents" section to the README; verify the file lists the three rollback steps

## 5. Verification

- [ ] 5.1 Run the full flow once: open a PR, see `check` and the preview comment, merge, see production update at `camp.mhabdullah.com`
