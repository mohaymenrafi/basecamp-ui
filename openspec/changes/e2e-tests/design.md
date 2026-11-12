# Design

## Context

PRD 19 describes the environment: the API image from GHCR, a Mongo replica set and Mailpit. BE-22 provides the image and the seed script. The web app runs as `next build && next start` against `http://localhost:8000`, which is same-site with `localhost:3000` (PRD 8.2).

## Goals / Non-Goals

**Goals:**
- A suite that runs the same way locally and in CI.

**Non-Goals:**
- CI wiring (`ci-quality-gates`). Cross-browser runs (Chromium only, for time).

## Decisions

### 1. Compose file
Services: `mongo` (`--replSet rs0` with an init healthcheck), `mailpit` (SMTP 1025, HTTP 8025), `api` (`ghcr.io/<owner>/project-camp-api:main`, env pointing at mongo and mailpit, `FRONTEND_URL=http://localhost:3000`, healthcheck on `/api/v1/healthcheck`). `docker compose up -d --wait`.

### 2. Playwright config
`webServer: { command: "pnpm build && pnpm start", url: "http://localhost:3000" }` for local runs. `use: { trace: "retain-on-failure", video: "retain-on-failure" }`. The project for E2E-04 records video always, for the README.

### 3. Seeding and helpers
`globalSetup` runs the backend seed (`docker compose exec api pnpm seed:e2e`, from BE-22) to create the verified owner and member users. `support/auth.ts` logs in through the UI once per role and saves `storageState`. `support/mailpit.ts` polls `GET /api/v1/search?query=to:<email>` for the link.

### 4. Real-time test
Two contexts with the owner and member storage states. Both open the board. The owner drags with `locator.dragTo` (or the keyboard path for stability). The member asserts `expect(doneColumn.getByText(title)).toBeVisible({ timeout: 2000 })`.

### 5. Smoke test
It uses the `E2E_USER` and `E2E_PASSWORD` secrets, has no seed, and makes no writes, so it is safe on production.

## Risks / Trade-offs

- [Drag flakiness in headless mode] → Prefer the keyboard sensor path (Space, arrows, Space), which is deterministic.
- [The GHCR image lags behind the backend main] → Pin by tag in compose. A mismatch shows up in the contract drift check.
