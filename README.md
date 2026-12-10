# Project Camp Web

The browser client for the Project Camp API: projects, members with roles, and a Kanban
board with real-time updates.

- Product requirements: [`PRD-frontend.md`](PRD-frontend.md)
- Design system: [`docs/design-system.md`](docs/design-system.md)
- Deploy, environments and rollback: [`docs/deploy.md`](docs/deploy.md)

## Development

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

The app expects the API from the `project-camp` repo at `http://localhost:8000`.

| Script                               | Does                                      |
| ------------------------------------ | ----------------------------------------- |
| `pnpm dev`                           | Dev server on `http://localhost:3000`     |
| `pnpm lint`, `pnpm typecheck`        | Static checks                             |
| `pnpm build`                         | Production build                          |
| `pnpm check:contrast`                | WCAG contrast check of the design tokens  |
| `pnpm api:pull`, `pnpm api:generate` | Pull the API spec and regenerate the SDK  |

## Demo account

"Try the demo" on the login screen logs in as the seeded demo user `alice`. Its password
(`Password123!`) is public on purpose, so anyone can try the app without signing up. The
button shows only when `NEXT_PUBLIC_DEMO_USERNAME` and `NEXT_PUBLIC_DEMO_PASSWORD` are set.

Visitors share the demo data and can change it. To restore it, rerun the backend seed
(`pnpm seed:docker` in `project-camp`). The seed touches only `@seed.test` users.

## Incidents

One line per production incident: date, cause, fix.

<!-- Example: 2026-12-01: login failed after deploy (wrong API URL in Vercel); fixed the env var and redeployed. -->
