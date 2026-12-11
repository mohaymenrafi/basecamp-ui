# Project Camp

A project management app for small teams: projects, members with roles, a Kanban
board with drag and drop, a paginated task list, and tasks with subtasks. It is the
web client for the [Project Camp API](https://github.com/mohaymenrafi/basecamp-api).

**[Try the demo →](https://camp.mhrafi.dev/login)** Press "Try the demo" on the login
page. No sign-up needed.

![The board of the demo project, light theme](docs/media/board-light.png)

The demo account (`alice` / `Password123!`) is public on purpose. It only holds seed
data. Other visitors use it too, so you may see their changes.

## What it does

- **Board.** Four status columns, drag and drop with mouse, touch and keyboard, quick
  add, search and an assignee filter. Moves are optimistic and roll back on error.
- **Task drawer.** Opens from a card or a row, edits inline with autosave, and has a
  subtask checklist. The URL holds the open task (`?task=`), so Back closes it.
- **List view.** All tasks in a table with server-side status and assignee filters,
  sort and pagination. Filters live in the URL.
- **Projects and members.** Create projects, add members, change roles and remove
  people. Three roles (owner, admin, member) decide what each screen offers.
- **Accounts.** Register, verify email, log in, reset a forgotten password, and change
  the password on the account page.
- **Themes and layout.** Light, dark and system themes. Works on phones, tablets and
  desktops.

| Board, dark theme                                         | Task drawer                                               |
| --------------------------------------------------------- | --------------------------------------------------------- |
| ![The board in the dark theme](docs/media/board-dark.png) | ![A task open in the drawer](docs/media/drawer-light.png) |

## Stack

Next.js 16 (App Router), React 19, TypeScript (strict), TanStack Query 5, nuqs for
URL state, dnd-kit, React Hook Form with Zod, Tailwind CSS 4 with shadcn/ui (Radix),
and a typed SDK generated from the API's OpenAPI spec with hey-api. Hosted on Vercel,
errors in Sentry, field metrics in Vercel Speed Insights.

## Architecture

### Data path

```mermaid
flowchart LR
  U["Browser"] -->|"pages"| W["Next.js on Vercel<br/>camp.mhrafi.dev"]
  U -->|"REST, cookies included"| A["Express API<br/>api.camp.mhrafi.dev"]
  A --> DB[("MongoDB Atlas")]
  U -. "errors" .-> S["Sentry"]
```

- The browser calls the API directly. The Next.js server does not proxy or fetch API
  data: it renders the static shell and public pages only.
- The API keeps tokens in httpOnly cookies on its own host. Both hosts are subdomains
  of one site, so the cookies work without a proxy. When an access token expires, the
  client runs one shared refresh and retries the waiting requests; a failed refresh
  ends the session in every tab.
- TanStack Query owns server state. Mutations update the cache optimistically and roll
  back from a snapshot on error. The URL owns view state (filters, open task, page).

### Contract pipeline

```mermaid
flowchart LR
  Z["API Zod schemas"] --> SPEC["openapi.json"]
  SPEC -->|"pnpm api:pull"| PIN["pinned copy in this repo"]
  PIN -->|"pnpm api:generate"| SDK["src/api/generated: types and SDK"]
  SDK --> TC["pnpm typecheck shows every break"]
```

Nobody writes API types by hand. When the API changes, the pinned spec diff shows it
and the type checker finds every place to update.

### Code layout

```
src/
  app/            routes only: thin pages that render a feature component
  features/       one folder per area: api, queries, mutations, cache helpers, components
  components/     shared UI: shadcn/ui parts, layout, loading, empty and error states
  lib/            API client, errors, permissions, query client, formatting
  api/generated/  generated from the OpenAPI spec, never edited
```

## Performance

Performance is treated as a feature. Page data requests start together with no
waterfalls, the board reads each column through its own cache selector with memoized
cards, and typing in the board search is deferred (`useDeferredValue`), so the input
stays responsive.

Lab numbers from a production build, measured on 2026-12-10 with Lighthouse-like
mobile throttling (4× CPU slowdown, 150 ms round trip, 1.6 Mbps), median of 3 runs.
The method, the desktop numbers and the raw data are in
[`docs/perf/lab-2026-12-10.md`](docs/perf/lab-2026-12-10.md).

| Route       | LCP      | CLS   | Interaction           | JS transferred |
| ----------- | -------- | ----- | --------------------- | -------------- |
| `/login`    | 432 ms   | 0     |                       | 404 KB         |
| `/projects` | 2,328 ms | 0.029 |                       | 501 KB         |
| Board       | 2,396 ms | 0.125 | Open a task: 48 ms    | 513 KB         |

LCP and the interaction are in the "good" range. Layout shift is not there yet: 0.125
on the mobile board and 0.287 on `/projects` at desktop size, most likely where the
loaded content replaces a skeleton of a different size. That is the next fix. Field
data from Speed Insights and before/after studies of each optimization will follow.

To look into a slow page, run `pnpm dev`, add `?vitals=debug` to any URL and open the
console. It logs the LCP element, the INP target with its input delay, processing time
and presentation delay, and the largest layout shift. Production builds contain none of
this code.

## Running locally

You need Node.js 22 or later, pnpm, and the API from the
[`basecamp-api`](https://github.com/mohaymenrafi/basecamp-api) repo running on
`http://localhost:8000` (its README has a Docker setup and a seed script).

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

Open `http://localhost:3000` and press "Try the demo", or log in as `alice` /
`Password123!` after you seed the API.

| Script                               | Does                                     |
| ------------------------------------ | ---------------------------------------- |
| `pnpm dev`                           | Dev server on `http://localhost:3000`    |
| `pnpm lint`, `pnpm typecheck`        | Static checks                            |
| `pnpm format:check`                  | Prettier check                           |
| `pnpm test`                          | Unit tests (Vitest)                      |
| `pnpm build`                         | Production build                         |
| `pnpm check:contrast`                | WCAG contrast check of the design tokens |
| `pnpm api:pull`, `pnpm api:generate` | Pull the API spec and regenerate the SDK |

## Testing

Unit tests cover the logic where a bug is likely and costly and a quick look in the
browser would not catch it: the API client (token refresh, error normalization), the
permissions helper, the cache helpers behind optimistic updates, URL parsing, schemas
and autosave. Screens are checked by hand in the browser. There are no end-to-end or
component tests, by choice: for a one-person project their upkeep costs more than the
bugs they would catch.

## Deploy and rollback

GitHub Actions is the only deployer. Every pull request runs lint, typecheck, the
format check, the contrast check and a build, then gets a preview deploy. A push to
`main` deploys to production with a Sentry release. Rollback is one command
(`vercel rollback`) or "Promote" on an earlier deploy. Details:
[`docs/deploy.md`](docs/deploy.md).

## More

- Product requirements: [`PRD-frontend.md`](PRD-frontend.md)
- Design system: [`docs/design-system.md`](docs/design-system.md)
- Change proposals and specs: [`openspec/`](openspec)
- Lab measurement notes: [`docs/perf/`](docs/perf)

## Demo account

"Try the demo" on the login screen logs in as the seeded demo user `alice`. Its password
(`Password123!`) is public on purpose, so anyone can try the app without signing up. The
button shows only when `NEXT_PUBLIC_DEMO_USERNAME` and `NEXT_PUBLIC_DEMO_PASSWORD` are set.

Visitors share the demo data and can change it. To restore it, rerun the backend seed
(`pnpm seed:docker` in `basecamp-api`). The seed touches only `@seed.test` users.

## Incidents

One line per production incident: date, cause, fix.

None so far.

## License

[MIT](LICENSE)
