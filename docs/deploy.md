# Deploy

GitHub Actions is the only deployer (PRD 20.3, D-04). Vercel's own Git deploys are off
(`vercel.json`: `git.deploymentEnabled: false`). The build that CI checked is the build
that ships: `vercel pull`, then `vercel build`, then `vercel deploy --prebuilt`.

## Environments

| Environment | Web URL                       | API URL                           | Deploy trigger                          | Login works |
| ----------- | ----------------------------- | --------------------------------- | --------------------------------------- | ----------- |
| Local       | `http://localhost:3000`       | `http://localhost:8000`           | `pnpm dev`                              | Yes         |
| Preview     | `https://<hash>.vercel.app`   | Production API                    | Every PR from this repo, after `check`  | No (PRD 8.2) |
| Production  | `https://camp.mhrafi.dev` | `https://api.camp.mhrafi.dev` | Push to `main`, after `check`           | Yes         |

Preview builds show the banner "Preview build. Login works only on the production
domain." Preview URLs are cross-site for the API cookies, so login fails there.

## Pipeline (`.github/workflows/ci.yml`)

| Job                 | Runs on                      | Does                                                                         |
| ------------------- | ---------------------------- | ---------------------------------------------------------------------------- |
| `check`             | Every PR and push to `main`  | Install (frozen lockfile), lint, typecheck, format check, contrast, build    |
| `deploy-preview`    | PRs from this repo           | Preview deploy, then one PR comment with the URL (updated on each push)      |
| `deploy-production` | Push to `main`               | Production deploy in the `production` GitHub environment, Sentry release     |

A newer run on the same ref cancels the older one. Unit tests are paused by owner
decision (see `CLAUDE.md`); the `pnpm test --run` step is commented out in `check`.

## One-time setup

### 1. Vercel project

1. Create the project in Vercel and link it to this repo: `pnpm dlx vercel@65.12.1 link`.
   Framework preset: Next.js. Install command: `pnpm install --frozen-lockfile`.
   Node.js version: 22.x (the same as CI). No Git connection: only CI deploys.
2. Read the ids from `.vercel/project.json` (`orgId`, `projectId`). Do not commit `.vercel/`.
3. Create a token at vercel.com → Account settings → Tokens.

### 2. GitHub secrets (Settings → Secrets and variables → Actions)

| Secret              | Value                   |
| ------------------- | ----------------------- |
| `VERCEL_TOKEN`      | The Vercel token        |
| `VERCEL_ORG_ID`     | `orgId`                 |
| `VERCEL_PROJECT_ID` | `projectId`             |

Also create the `production` environment (Settings → Environments). Required reviewers
can be added there later.

Sentry (used by `deploy-production` to upload source maps and mark the release deployed):

| Kind     | Name                | Value                                                   |
| -------- | ------------------- | ------------------------------------------------------- |
| Secret   | `SENTRY_AUTH_TOKEN` | Sentry auth token with the `project:releases` scope      |
| Variable | `SENTRY_ORG`        | Sentry organization slug (Settings → Variables)         |
| Variable | `SENTRY_PROJECT`    | Sentry project slug                                     |

The release name is the git SHA. Source maps are uploaded during `vercel build --prod`
and deleted from the output, so `/_next/static/**/*.map` returns 404.

### 3. Environment variables in Vercel (PRD 20.2)

Set them per environment in the Vercel project. `vercel pull` brings them into the CI build.

| Name                        | Preview                                 | Production                                |
| --------------------------- | --------------------------------------- | ----------------------------------------- |
| `NEXT_PUBLIC_API_URL`       | `https://api.camp.mhrafi.dev`       | `https://api.camp.mhrafi.dev`         |
| `NEXT_PUBLIC_SOCKET_URL`    | `https://api.camp.mhrafi.dev`       | `https://api.camp.mhrafi.dev`         |
| `NEXT_PUBLIC_APP_ENV`       | `preview`                               | `production`                              |
| `NEXT_PUBLIC_SENTRY_DSN`    | Sentry DSN                              | Sentry DSN                                |
| `NEXT_PUBLIC_DEMO_USERNAME` | empty, or `alice` (P1)                  | empty, or `alice` (P1)                    |
| `NEXT_PUBLIC_DEMO_PASSWORD` | empty, or the public demo password (P1) | empty, or the public demo password (P1)   |

Check with `pnpm dlx vercel@65.12.1 env ls`.

The CI `check` job does not use these. It builds with the dummy values in `.env.ci`.

### 4. Monitoring

- Sentry: create a Next.js project and put its DSN in `NEXT_PUBLIC_SENTRY_DSN` for Preview
  and Production. Local development sends nothing (`enabled` is off for `local`).
- Speed Insights: enable it in the Vercel project (Project → Speed Insights). Metrics are
  grouped by route pattern, for example `/projects/[projectId]/board`.

### 5. Domain and DNS (PRD 8.2)

1. In Vercel: Project → Settings → Domains → add `camp.mhrafi.dev`.
2. In Porkbun (DNS for `mhrafi.dev`), add the record Vercel shows:
   `camp` `CNAME` `3626e62513085aca.vercel-dns-017.com` (`cname.vercel-dns.com` also works).
3. Do not change the apex `mhrafi.dev` (portfolio). The API stays at
   `api.camp.mhrafi.dev` (Render), so web and API share one site and the cookies are
   first-party.
4. Check: `https://camp.mhrafi.dev` serves the app over HTTPS, and login sets cookies.

### 6. Branch rules (PRD 20.5)

On `main`:

- Require a pull request before merging, and allow squash merge only
  (Settings → General → Pull requests: untick merge commits and rebase merging).
- Require status checks to pass: `check` (later also `e2e`, `lighthouse`, `contract-drift`).
  GitHub allows branch protection on a private repo only with GitHub Pro. On the free plan
  this rule is not enforced; squash-only merging is set.
- Branch names: `feat/<topic>`, `fix/<topic>`. Conventional commits.

## Rollback (PRD 20.7)

1. Run `pnpm dlx vercel@65.12.1 rollback` or use "Promote" on an earlier deploy in the
   Vercel dashboard.
2. Open a revert PR, so that `main` matches production again.
3. Write one line in the README "Incidents" section: date, cause, fix.
