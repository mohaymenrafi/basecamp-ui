# Proposal

## Why

Goal 3 of the PRD is "run in production on a custom domain, with automated CI/CD". Production must deploy only after CI passes (D-04). Setting this up before the features means every later PR gets checked and deployed the same way, and the P0 deploy is a merge, not a project.

## What Changes

- Add `.github/workflows/ci.yml` with the `check` job (install, lint, typecheck, unit tests, `pnpm check:contrast`, build) on every PR and on pushes to `main`, with concurrency cancelling.
- Add a `deploy-preview` job for PRs (`vercel pull` / `vercel build` / `vercel deploy --prebuilt`) that comments the preview URL on the PR.
- Add a `deploy-production` job on `main` after `check`, in the `production` GitHub environment (`vercel deploy --prebuilt --prod`).
- Turn off Vercel Git auto-deploys (`vercel.json` `git.deploymentEnabled: false`).
- Add the preview banner: "Preview build. Login works only on the production domain." when `NEXT_PUBLIC_APP_ENV=preview`.
- Document the manual setup: Vercel project, env vars per environment, the `camp.mhabdullah.com` CNAME, branch protection (squash only, required `check`), and the rollback steps (PRD 20.7) in `docs/deploy.md`.

PRD IDs covered: section 8.2 (domain plan, preview banner), 20.1, 20.2 (CI secrets), 20.3 (P0 parts), 20.4 (`check`, `deploy-preview`, `deploy-production`), 20.5, 20.7, D-04, D-09.

Backend dependencies: none for the pipeline. The production API at `api.camp.mhabdullah.com` must exist for login to work after deploy (BE-01).

Changes that must be applied before this one: `setup-foundation`, `setup-api-client`, `setup-shared-ui` (so that `check` has lint, typecheck and tests to run).

## Capabilities

### New Capabilities
- `delivery-pipeline`: How code moves from a pull request to production: required checks, preview deploys, production deploys gated on CI, and rollback.
- `preview-banner`: The visible notice on preview deploys that login does not work there.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `.github/workflows/ci.yml`, `vercel.json`, `docs/deploy.md`, `src/components/layout/preview-banner.tsx`.
- Root layout renders the preview banner when the env says `preview`.
- GitHub secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`. Manual DNS record at the domain registrar.
