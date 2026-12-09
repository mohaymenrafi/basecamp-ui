# Product Requirements Document: Project Camp Web (Frontend)

| Field          | Value                                                                                        |
| -------------- | -------------------------------------------------------------------------------------------- |
| Version        | 1.5.0                                                                                        |
| Date           | 2026-12-09                                                                                   |
| Status         | Approved for build                                                                           |
| Owner          | Rafi                                                                                         |
| Backend source | `PRD-v1.1.md`, `backlog.md`, and the API code and `openapi/openapi.json` at backend PR #14 (commit `8883c25`) |
| Scope          | Web client for the Project Camp API, including real-time updates and CI/CD                   |

---

## 0. How to read this document

This document is the single source of truth for the frontend's behavior and copy. `docs/design-system.md` is the single source of truth for its visual design (section 17.5). If the code and either document disagree, update one of them in the same pull request.

**Words with a fixed meaning**

| Word     | Meaning                                              |
| -------- | ---------------------------------------------------- |
| must     | The requirement is mandatory for its priority level. |
| must not | The behavior is forbidden.                           |
| can      | The behavior is allowed but not required.            |
| P0       | Required for the first public deploy (MVP).          |
| P1       | Required for "portfolio complete".                   |
| P2       | Later. Do not build before all P1 items are done.    |

**Identifiers**

- `FR-<AREA>-<NN>`: functional requirement. Example: `FR-BOARD-03`.
- `NFR-<NN>`: non-functional requirement.
- `BE-<NN>`: change that the backend must make (section 21).
- `RT-<NN>`: real-time requirement.

**Writing style.** This document uses ASD-STE100-style English: short sentences, active voice, one word for one meaning. UI text in section 17 uses the same style.

---

## 1. Summary

### 1.1 Purpose

Project Camp Web is a browser app for the Project Camp API. Users create projects, add members with roles, manage tasks and subtasks on a Kanban board, and keep shared project notes. Changes from other members appear in real time.

### 1.2 Goals

1. Give a complete, usable interface for every API feature that exists today.
2. Show changes from other members in under 1 second, without a page reload.
3. Run in production on a custom domain, with automated CI/CD.
4. Serve as a portfolio piece. A reviewer must understand the product and try it in under 2 minutes.

### 1.3 Non-goals (v1)

- Comments and replies on tasks.
- File attachments. The backend does not have them yet.
- Notifications by email or push. The only email is the one the backend sends now.
- Native mobile apps. The web app must work on mobile browsers.
- Offline mode.
- AI features. Section 24 reserves space for them.

---

## 2. Users and use cases

### 2.1 User types

| User type      | Description                                         | Main need                                              |
| -------------- | --------------------------------------------------- | ------------------------------------------------------ |
| Project owner  | Created the project. Has full control.              | Set up the project, add people, track work.            |
| Project admin  | Added by an owner or admin with role `admin`.       | Manage members and tasks.                              |
| Project member | Added with role `member`.                           | See tasks, create and update tasks, complete subtasks. |
| Reviewer       | A recruiter or engineer who looks at the portfolio. | Try the app fast, with no setup.                       |

Roles are per project. One user can be an owner in project A and a member in project B.

### 2.2 Main use cases

| ID    | Use case                                                                                        | Priority |
| ----- | ----------------------------------------------------------------------------------------------- | -------- |
| UC-01 | A new user registers, verifies the email, logs in, and creates a first project.                 | P0       |
| UC-02 | An owner adds a registered user to a project by email.                                          | P0       |
| UC-03 | A member creates a task, assigns it, and moves it across the board.                             | P0       |
| UC-04 | Two members look at the same board. One moves a task. The other sees the move without a reload. | P0       |
| UC-05 | A member opens a task and completes subtasks.                                                   | P1       |
| UC-06 | An owner changes a member role or removes a member.                                             | P1       |
| UC-07 | A user resets a forgotten password.                                                             | P1       |
| UC-08 | A user who did not get the verification email asks for a new link.                              | P1       |
| UC-09 | A reviewer clicks "Try the demo" and sees a project with data.                                  | P1       |
| UC-10 | An owner renames or deletes a project.                                                          | P1       |
| UC-11 | A member writes a project note. Another member reads and edits it.                              | P1       |

---

## 3. Scope by priority

| Area        | P0                                                                                                         | P1                                                                             | P2                              |
| ----------- | ---------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ | ------------------------------- |
| Auth        | Login, register, logout, session refresh, route guard, check your inbox, verify email, resend verification | Forgot and reset password, change password, log out of all devices, demo login | Multi-tab logout sync           |
| Projects    | List, create                                                                                               | Rename, edit description, delete                                               | Sort and search projects        |
| Board       | 4 status columns, drag to change status, quick add, client-side filters                                    | Keyboard move menu, mobile tabs, "changed" highlight                           | Saved filters                   |
| Task        | Drawer: view, edit title, description, status, assignee, delete                                            | Copy link, conflict notice                                                     | Activity history                |
| Subtasks    | None                                                                                                       | List, add, rename, complete, delete                                            | Bulk delete                     |
| List view   | None                                                                                                       | Paginated table with server filters                                            | Bulk delete of tasks            |
| Notes       | None                                                                                                       | List, create, edit, delete                                                     | Bulk delete, search             |
| Members     | List, add                                                                                                  | Change role, remove                                                            | Invite a non-registered user    |
| Real-time   | Task events, project room, connection status                                                               | Subtask, member, and project events, access revoked handling                   | Presence ("who is here")        |
| Account     | None                                                                                                       | Profile view, change password                                                  | Avatar upload                   |
| Platform    | CI on PR, production deploy on main, Sentry, custom domain, generated API types                            | Preview deploys, contract drift check       | Renovate                        |
| Performance | Performance budgets, Web Vitals reporting in production                                                    | Performance case study in the README     | INP interaction benchmark in CI |
| Landing     | None                                                                                                       | Public landing page at `/` with "Try the demo" (11.18)                         | None                            |
| Theme       | Light                                                                                                      | Dark and system                                                                | None                            |

---

## 4. Glossary

| Term              | Definition                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------- |
| Project           | A container for members and tasks.                                                                      |
| Member            | A user who has access to a project. The membership record holds the role.                               |
| Role              | The access level of a member in one project: `owner`, `admin`, or `member`.                             |
| Task              | A unit of work in a project. It has a title, description, status, and optional assignee.                |
| Status            | The state of a task: `backlog`, `todo`, `in-progress`, or `done`.                                       |
| Subtask           | A checklist item inside a task.                                                                         |
| Note              | A titled plain-text page in a project. Every member can read and edit it.                               |
| Board             | The Kanban screen. It shows one column for each status.                                                 |
| Drawer            | A panel that opens on the right side of the screen. The task details open in a drawer.                  |
| Access token      | A short-lived JWT. The API stores it in an httpOnly cookie.                                             |
| Refresh token     | A long-lived JWT. The API uses it to issue a new access token.                                          |
| Query cache       | The TanStack Query store. It holds all server data in the browser.                                      |
| Optimistic update | The app changes the cache before the server responds. If the request fails, the app reverts the change. |
| Invalidate        | Mark cached data as old so that TanStack Query fetches it again.                                        |
| Room              | A Socket.IO channel. The server sends project events only to sockets in that project room.              |
| Event             | A message that the server pushes over the socket, for example `task:updated`.                           |
| Actor             | The user who caused an event.                                                                           |

---

## 5. System context

### 5.1 Context diagram

```mermaid
flowchart LR
  U["User browser"] -->|"HTTPS pages: camp.mhrafi.dev"| W["Web app (Vercel)"]
  U -->|"HTTPS REST: api.camp.mhrafi.dev/api/v1"| A["API: Express (Render)"]
  U <-->|"WebSocket: api.camp.mhrafi.dev/socket.io"| A
  A --> DB[("MongoDB Atlas")]
  A --> M["SMTP (Mailtrap)"]
  W -. "browser errors" .-> S["Sentry"]
  A -. "server errors" .-> S
```

The web app and the API are subdomains of the portfolio domain `mhrafi.dev`. Section 8.2 explains why one shared domain is a P0 requirement.

### 5.2 Rules for the data path

1. The browser calls the API directly. The web server does not proxy API calls.
2. All API calls run in the browser (client-side rendering for authenticated screens).
3. The web server renders only the static app shell and public pages.
4. The browser sends cookies with every API call (`credentials: "include"`).

**Reason.** The API keeps tokens in httpOnly cookies on the API host. The Next.js server cannot read those cookies. Server-side calls would need cookie forwarding and add complexity with no product benefit. The app has no SEO need behind the login.

**Consequence for Next.js.** Do not use Server Components, Server Actions, or Route Handlers to fetch API data. Authenticated pages are Client Components that use TanStack Query. Server Components are allowed only for static layout markup and metadata.

---

## 6. Technology stack

### 6.1 Decided

| Concern                  | Choice                                                                        | Reason                                                                         |
| ------------------------ | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Language                 | TypeScript, `strict: true`                                                    | Type safety across the API contract.                                           |
| UI library               | React 19                                                                      | Required.                                                                      |
| Styling                  | Tailwind CSS                                                                  | Fast, consistent.                                                              |
| Components               | shadcn/ui (Radix primitives)                                                  | Accessible, owned code.                                                        |
| Server state             | TanStack Query v5                                                             | Cache, retries, optimistic updates.                                            |
| Forms                    | React Hook Form + Zod                                                         | The same validation library as the backend.                                    |
| Drag and drop            | dnd-kit                                                                       | Keyboard and pointer support.                                                  |
| Real-time                | socket.io-client v4                                                           | Matches the planned server.                                                    |
| Toasts                   | sonner                                                                        | Works with shadcn/ui.                                                          |
| Icons                    | lucide-react                                                                  | Works with shadcn/ui.                                                          |
| Dates                    | `Intl.DateTimeFormat` and `Intl.RelativeTimeFormat`                           | No extra library.                                                              |
| Unit tests               | Vitest                                                                        | Only for logic where a bug is likely and costly (section 19, D-21).            |
| Error monitoring         | Sentry (free tier)                                                            | Source maps, release tracking.                                                 |
| Framework                | Next.js, App Router, latest stable version                                    | Decided (D-08). Strong skill, high job demand, Vercel AI SDK for the AI phase. |
| URL search params        | `nuqs` with Zod parsers                                                       | Type-safe search params for filters, page, and the open task.                  |
| API types and SDK        | `@hey-api/openapi-ts` (TypeScript types, SDK functions, and the fetch client) | Generated from the backend OpenAPI spec. Section 13.5.                         |
| Field performance data   | `useReportWebVitals` (Next.js) with Vercel Speed Insights                     | p75 Web Vitals for each route. Section 18.1.                                   |
| Lab performance data     | Lighthouse in Chrome DevTools, run by hand                                    | Numbers for the case study. No Lighthouse CI (D-21). Section 18.1.             |
| Bundle analysis          | `@next/bundle-analyzer`                                                       | Checks the JavaScript budgets.                                                 |
| Hosting                  | Vercel                                                                        | Native Next.js support.                                                        |
| Package manager          | pnpm                                                                          | Same as the backend.                                                           |
| Repository               | New repo `project-camp-web`                                                   | Separate deploy and CI. Section 24.3 describes a later monorepo option.        |

### 6.2 Next.js rules

| Concept          | Rule                                                                                                                                   |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| Route groups     | `app/(auth)/` for public auth pages. `app/(app)/` for authenticated pages.                                                             |
| Route files      | Example: `app/(app)/projects/[projectId]/board/page.tsx`. Page files stay thin. They render one feature component.                     |
| Client boundary  | `app/(app)/layout.tsx` renders `<Providers>` (QueryClient, nuqs adapter, theme, toaster) and `<AuthGate>`. Both are Client Components. |
| Route guard      | The client `AuthGate` component (section 8.5). Do not use `middleware.ts` for auth: the web host cannot see the API cookies.           |
| Search params    | `nuqs` with Zod parsers. One parser file for each screen.                                                                              |
| Data fetching    | TanStack Query in Client Components only (section 5.2).                                                                                |
| Env vars         | `NEXT_PUBLIC_` prefix for client values. Parse them in `lib/env.ts`.                                                                   |
| Not found        | `app/not-found.tsx` and `notFound()`                                                                                                   |
| Error boundary   | `app/(app)/error.tsx` and `app/global-error.tsx`. Both report to Sentry.                                                               |
| Security headers | `headers()` in `next.config.ts` (NFR-14).                                                                                              |
| Sentry           | `@sentry/nextjs`, with source map upload in CI.                                                                                        |
| Images           | `next/image` with `remotePatterns` for the avatar host (`placehold.co` today).                                                         |

---

## 7. Architecture

### 7.1 Layers

```mermaid
flowchart TD
  R["Routes and pages"] --> F["Feature components"]
  F --> P["Permissions helper: can(role, action)"]
  F --> H["Query and mutation hooks"]
  H --> QC["Query cache (TanStack Query)"]
  H --> AP["Feature API functions: unwrap the envelope"]
  AP --> G["Generated SDK (hey-api)"]
  G --> C["API client: hey-api fetch client with the refresh wrapper"]
  C --> API[("REST API")]
  RT["Realtime module: socket.io-client"] --> QC
  RT --> SK[("Socket.IO server")]
```

**Rules**

1. Components must not call `fetch` or the generated SDK directly. Components call hooks.
2. Hooks must not know the response envelope. The feature API functions call the generated SDK, unwrap `data`, and return the domain types.
3. Only the API client handles HTTP status codes, refresh, and retries.
4. Nobody edits the generated code by hand. To change it, change the backend spec and run `pnpm api:generate`.
5. Only the realtime module writes socket data to the query cache.
6. Components must use `can()` for every permission decision. Components must not compare role strings directly.

### 7.2 Folder structure

```
src/
  app/                       Next.js routes, layouts, error and not-found files. Thin files.
  features/
    auth/
      api.ts                 Calls the generated SDK, unwraps the envelope
      queries.ts             Query keys and query options
      mutations.ts           Mutation hooks
      schemas.ts             Zod form schemas
      components/            LoginForm, RegisterForm, AuthGate, VerifyEmailGate
    projects/
    board/                   Board, Column, TaskCard, QuickAdd, BoardFilters
    tasks/                   TaskDrawer, TaskForm, TaskListView
    subtasks/
    members/
    account/
    realtime/
      socket.ts              Socket singleton and lifecycle
      events.ts              Event types and handlers
      useProjectRoom.ts      Join and leave a project room
      ConnectionStatus.tsx
  api/
    generated/               hey-api output. Committed. Never edit by hand.
  lib/
    api-client.ts            Configures the generated client and the refresh wrapper
    api-error.ts
    query-client.ts
    env.ts                   Zod-validated environment variables
    permissions.ts
    format.ts                Date and text helpers
    web-vitals.tsx           useReportWebVitals reporter (section 18.1)
  components/
    ui/                      shadcn/ui components
    layout/                  AppShell, Sidebar, Topbar, PageHeader
    feedback/                EmptyState, ErrorState, Spinner, ConfirmDialog
  types/
    api.ts                   Re-exports of the generated domain types under short names
  test/
    msw/                     MSW handlers and fixtures
openapi/
  openapi.json               Pinned copy of the backend spec (section 13.5)
openapi-ts.config.ts         hey-api config
```

### 7.3 Who owns which state

| State                                          | Owner                                          | Example                                    |
| ---------------------------------------------- | ---------------------------------------------- | ------------------------------------------ |
| Server data                                    | Query cache                                    | Projects, tasks, members, current user     |
| Screen state that a user can share or bookmark | URL search params                              | `?view=list`, `?task=<id>`, `?status=todo` |
| Form input                                     | React Hook Form                                | Task title being edited                    |
| Short-lived UI state                           | Component state                                | Dialog open, drag in progress              |
| User preferences                               | `localStorage` (wrapped in try/catch)          | Theme, last used board filters             |
| Socket connection state                        | Realtime module (small store or React context) | `connected`, `reconnecting`                |

The app must not use a global client store (Redux, Zustand) in v1. Add one only if a real need appears, and record it in section 23.

### 7.4 Frontend domain types

These types match the response schemas in the backend OpenAPI spec at backend PR #14 (commit `8883c25`). Do not write them by hand: `src/types/api.ts` re-exports the generated hey-api types under these names (section 13.5). Two names differ from the generated ones: the generated `Project` has no `myRole` (only `ProjectListItem` has it), so `src/types/api.ts` builds the frontend `Project` as the generated `Project` plus `myRole`, and takes `ProjectRole` from `ProjectListItem["myRole"]`. `NoteListItem` is a generated name. This section is the human-readable reference.

```ts
type ID = string; // 24-character hex ObjectId

type ProjectRole = "owner" | "admin" | "member";
type TaskStatus = "backlog" | "todo" | "in-progress" | "done";

interface Avatar {
  url?: string; // show this image if set
  localPath?: string; // server-side path. The frontend ignores it.
}

interface UserSummary {
  // generated name: UserRef (MemberUser adds email)
  id: ID;
  username: string;
  fullname?: string;
  avatar: Avatar;
}

interface CurrentUser extends UserSummary {
  // generated name: User
  email: string;
  isEmailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

interface Project {
  id: ID;
  name: string;
  description: string;
  createdBy: UserSummary; // populated in list, detail, and update
  myRole: ProjectRole; // the current user's role. List items carry it; for detail, features/projects/api.ts copies `role` into it
  createdAt: string;
  updatedAt: string;
}

interface ProjectListItem extends Project {
  memberCount: number; // list response only
}

interface Member {
  // generated name: ProjectMember
  id: ID; // membership id. Do not use it in member URLs (use user.id).
  projectId: ID;
  userId: ID; // same value as user.id
  user: UserSummary & { email: string };
  role: ProjectRole;
  createdAt: string; // when the user joined the project
  updatedAt: string;
}

interface SubtaskCount {
  total: number;
  done: number;
}

interface Task {
  // returned by create and update
  id: ID;
  projectId: ID;
  title: string;
  description: string;
  status: TaskStatus;
  assignedTo: UserSummary | null; // same name as the request field
  createdBy: UserSummary;
  createdAt: string;
  updatedAt: string;
}

interface TaskListItem extends Task {
  subtaskCount: SubtaskCount; // list and detail only
}

interface TaskDetail extends TaskListItem {
  subtasks: Subtask[]; // oldest first
}

interface Subtask {
  id: ID;
  taskId: ID;
  projectId: ID;
  title: string;
  isCompleted: boolean;
  createdBy: UserSummary | ID; // populated in subtask responses, a raw id inside TaskDetail (BE-27)
  createdAt: string;
  updatedAt: string;
}

interface Note {
  id: ID;
  projectId: ID;
  title: string;
  content: string; // plain text
  createdBy: UserSummary;
  createdAt: string;
  updatedAt: string;
}

// The notes list leaves out `content` to keep the page small.
type NoteListItem = Omit<Note, "content">;

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number; // 0 when total is 0
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

// Frontend shape for every paginated list. The API returns
// { projects | tasks | notes: T[], pagination }. The feature API
// function renames the array to `items` (section 13.5 example).
interface Page<T> {
  items: T[];
  pagination: Pagination;
}
```

Rules:

1. The API uses `id`, never `_id`. No component may read `_id`.
2. An avatar shows `avatar.url` if it is set and is not the backend default `https://placehold.co/200x200` (the API gives every new user that URL). Otherwise it shows the initials of `fullname`, or of `username` if `fullname` is empty.
3. Components must not read `Subtask.createdBy`. The UI does not show the subtask creator in v1, and the field has two shapes (BE-27).

---

## 8. Authentication and session

### 8.1 Token model

- The API sets two httpOnly cookies on login and on refresh: `accessToken` and `refreshToken`.
- The API also returns both tokens in the JSON body. The frontend must ignore them.
- The frontend must not store tokens in `localStorage`, `sessionStorage`, or JavaScript memory.
- The frontend cannot read the cookies. It learns the login state from `GET /users/me`.
- Each login creates one server-side session for that device. Both tokens carry the session id (`sid`). A user can have many sessions at the same time (one per device or browser).
- The API checks the session on every authenticated request. If the session does not exist, the API returns 401 even when the access token has not expired. The frontend does not read `sid`.
- Each refresh replaces the refresh token (rotation). The API accepts each refresh token one time only. If the API gets an old refresh token, it ends that session and returns 401.
- A session ends when: the user logs out on that device, the user logs out of all devices, the user changes the password on another device, or the refresh token expires.

### 8.2 Domain and cookie strategy (P0)

The web app and the API must share one registrable domain:

| Environment    | Web origin                    | API origin                        | Same site?                         |
| -------------- | ----------------------------- | --------------------------------- | ---------------------------------- |
| Local          | `http://localhost:3000`       | `http://localhost:8000`           | Yes (ports do not change the site) |
| Production     | `https://camp.mhrafi.dev` | `https://api.camp.mhrafi.dev` | Yes                                |
| Vercel preview | `https://<hash>.vercel.app`   | `https://api.camp.mhrafi.dev` | No                                 |

**Reason.** If the domains differ (for example `vercel.app` and `onrender.com`), the cookies become third-party cookies. Safari blocks them, and other browsers restrict them. Login then fails for many users.

**Hosts on `mhrafi.dev`**

| Host                      | Serves                                  | DNS record                             |
| ------------------------- | --------------------------------------- | -------------------------------------- |
| `mhrafi.dev`          | Portfolio site (exists)                 | No change                              |
| `camp.mhrafi.dev`     | Project Camp web app (Vercel)           | `CNAME` to the value that Vercel shows |
| `api.camp.mhrafi.dev` | Project Camp API and Socket.IO (Render) | `CNAME` to the value that Render shows |

Rules:

1. The API must not set the cookie `Domain` attribute. The cookies then belong only to `api.camp.mhrafi.dev`. The portfolio site and other projects never receive them.
2. Future projects use the same pattern: `<project>.mhrafi.dev` for the web app and `api.<project>.mhrafi.dev` for the API.
3. The portfolio site links to `camp.mhrafi.dev`.

**Cookie settings that the API must use (BE-01):**

| Attribute  | Value                                                                                                        |
| ---------- | ------------------------------------------------------------------------------------------------------------ |
| `HttpOnly` | true                                                                                                         |
| `Secure`   | true in production. False in local development, because Safari rejects Secure cookies on `http://localhost`. |
| `SameSite` | `Lax`                                                                                                        |
| `Path`     | `/`                                                                                                          |
| `Domain`   | Not set (host-only cookie on the API host)                                                                   |

**Preview deploys.** Login does not work on Vercel preview URLs, because they are cross-site. Use previews for visual review only. The preview build must show a banner: "Preview build. Login works only on the production domain." Section 20.6 describes an optional staging domain.

### 8.3 Login flow

```mermaid
sequenceDiagram
  actor U as User
  participant W as Web app
  participant A as API
  U->>W: Submit login form
  W->>A: POST /users/login (credentials include)
  A-->>W: 200, Set-Cookie accessToken and refreshToken
  W->>W: Ignore tokens in the body
  W->>A: GET /users/me
  A-->>W: 200 user
  W->>W: Put user in cache key ["auth","me"]
  W->>W: Connect the socket
  W-->>U: Go to the redirect path, or to /projects
```

### 8.4 Session refresh flow

```mermaid
sequenceDiagram
  participant Q as Query or mutation
  participant C as API client
  participant A as API
  Q->>C: request(GET /projects)
  C->>A: GET /projects
  A-->>C: 401
  alt No refresh is in progress
    C->>A: POST /users/refresh-token
    A-->>C: 200, new cookies
  else A refresh is in progress
    C->>C: Wait for the shared refresh promise
  end
  C->>A: Retry GET /projects one time
  A-->>C: 200 data
  C-->>Q: data
  Note over C,A: If the refresh returns 401, end the session (FR-AUTH-09)
```

Each refresh replaces the refresh token, and the API accepts an old refresh token one time only (8.1). Two refresh requests that use the same old token end the session. The shared promise (FR-AUTH-04) stops this inside one tab. A lock across tabs stops it between tabs.

### 8.5 Route guard

```mermaid
flowchart TD
  S["User opens an app route"] --> Q{"Is ['auth','me'] in the cache?"}
  Q -->|Yes| OK["Render the route"]
  Q -->|No| L["Render the app shell with skeletons. Call GET /users/me. Page queries start at the same time (PERF-12)"]
  L --> R{"Result"}
  R -->|200| V{"isEmailVerified?"}
  Q -->|Yes| V
  V -->|true| OK["Render the route"]
  V -->|"false (should not happen, D-16)"| VP["Log out locally. Go to /verify-email"]
  R -->|"401 after refresh attempt"| G["Go to /login?redirect=current path"]
  R -->|"Network error"| E["Show the offline error screen with a Retry button"]
```

Public routes (`/login`, `/register`, `/forgot-password`, `/reset-password/*`, `/verify-email`, `/verify-email/:token`) must not call the guard. If a logged-in user opens `/login` or `/register`, the app must go to `/projects`.

### 8.6 Email verification gate

A user with an unverified email cannot log in (D-16). The API does not create a session on register, and login returns 403 with `code: "EMAIL_NOT_VERIFIED"` until the email is verified. So the gate is a logged-out flow: the user never reaches an app route before verification.

```mermaid
flowchart TD
  RG["Register: 201"] --> PE["/verify-email?email=...: Check your inbox (logged out)"]
  LG["Login"] --> R{"Result"}
  R -->|"200"| ME["GET /users/me"] --> P["/projects or the redirect path"]
  R -->|"403 EMAIL_NOT_VERIFIED"| PE
  PE -->|"Send a new link"| PE
  PE -.->|"User clicks the link in the email"| VT["/verify-email/:token"]
  VT -->|"200"| OK["Your email is verified. Log in."]
  OK --> LG
  PE -->|"I verified my email"| LG
```

| Layer          | Rule                                                                                                                                                                                                 |
| -------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend login  | Returns 403 `EMAIL_NOT_VERIFIED` for an unverified user, after the password check. It sets no cookies.                                                                                               |
| Backend resend | `POST /users/resend-email-verification` is public. Body `{ email }`. It returns the same 200 and message for an unknown, unverified, or verified email (BE-25, done). Rate limited.                  |
| Backend link   | The email link opens `${FRONTEND_URL}/verify-email/:token` (BE-08, done).                                                                                                                             |
| Frontend login | A 403 `EMAIL_NOT_VERIFIED` from login goes to `/verify-email`, with `email` if the identifier contains `@` (FR-AUTH-10).                                                                             |
| Frontend guard | Defensive only. If `/users/me` returns `isEmailVerified: false`, or any request returns 403 `EMAIL_NOT_VERIFIED`, the app calls `POST /users/logout`, clears the cache, and goes to `/verify-email`. |
| Realtime       | The socket must not connect until `isEmailVerified` is true (RT-05).                                                                                                                                 |
| Members        | An owner or admin can add a registered user who is not verified. That user sees the project after they verify and log in.                                                                            |

### 8.7 Auth requirements

| ID         | Requirement                                                                                                                                                                                                                                                                                                        | Priority |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| FR-AUTH-01 | The API client must send `credentials: "include"` on every request.                                                                                                                                                                                                                                                | P0       |
| FR-AUTH-02 | The app must call `GET /users/me` one time on start. The result goes to the cache key `["auth","me"]` with `staleTime: Infinity`.                                                                                                                                                                                  | P0       |
| FR-AUTH-03 | On a 401 from any endpoint except `/users/login`, `/users/register`, and `/users/refresh-token`, the API client must call `POST /users/refresh-token` and retry the original request one time.                                                                                                                     | P0       |
| FR-AUTH-04 | Only one refresh request can run at a time. Parallel 401 responses must wait for the same refresh promise. The refresh must also run inside a cross-tab lock (`navigator.locks.request("auth-refresh", ...)`), because the API rotates the refresh token and ends the session if two tabs send the same old token. | P0       |
| FR-AUTH-05 | The app must keep the `redirect` search param through login. The app must accept only relative paths that start with `/` and not with `//`. This prevents open redirects.                                                                                                                                          | P0       |
| FR-AUTH-06 | After a successful register, the app must not try to log in. It goes to `/verify-email?email=<email>`. The API sets no cookies on register, and login fails until the email is verified (D-16).                                                                                                                    | P0       |
| FR-AUTH-07 | The login form must accept "Email or username" in one field. If the value contains `@`, the app sends `email`. If not, the app sends `username`.                                                                                                                                                                   | P0       |
| FR-AUTH-08 | Logout must call `POST /users/logout`, disconnect the socket, clear the query cache, and go to `/login`. This ends only the session of the current device. Other devices stay logged in. If the logout request fails, the app must still clear local state and go to `/login`.                                     | P0       |
| FR-AUTH-09 | When the session ends (refresh fails), the app must clear the cache, disconnect the socket, and go to `/login?redirect=<path>` with the toast "Your session ended. Log in again." This includes a session that another device ended (log out of all devices, or a password change).                                | P0       |
| FR-AUTH-10 | If login returns 403 with `code: "EMAIL_NOT_VERIFIED"`, the app must go to `/verify-email`, with `?email=<identifier>` if the identifier contains `@`. No app route may render for an unverified user (8.6).                                                                                                       | P0       |
| FR-AUTH-11 | The login screen must show a "Try the demo" button. It logs in with the demo account from env vars (BE-12, the seed user).                                                                                                                                                                                         | P1       |
| FR-AUTH-12 | When a user logs out in one tab, the other tabs must go to `/login`. Use `BroadcastChannel("auth")`.                                                                                                                                                                                                               | P2       |
| FR-AUTH-13 | The app must offer "Log out of all devices". It calls `POST /users/logout-all`, then does the same local steps as FR-AUTH-08 (disconnect the socket, clear the query cache, go to `/login`). This ends every session of the user, including the current one. The app must ask the user to confirm first.           | P1       |
| FR-AUTH-14 | After a successful `POST /users/change-password`, the current device stays logged in. The API ends the sessions of all other devices. The app must not log out the current device and must not call refresh.                                                                                                       | P1       |

---

## 9. Navigation and route map

### 9.1 Routes

| Path                            | Screen                                                         | Auth     | Priority |
| ------------------------------- | -------------------------------------------------------------- | -------- | -------- |
| `/`                             | Landing page (11.18). Until it ships: redirect to `/projects`  | Public   | P1       |
| `/login`                        | Login                                                          | Public   | P0       |
| `/register`                     | Register                                                       | Public   | P0       |
| `/forgot-password`              | Forgot password                                                | Public   | P1       |
| `/reset-password/:token`        | Reset password                                                 | Public   | P1       |
| `/verify-email`                 | Check your inbox. Search param: `email` (optional)             | Public   | P0       |
| `/verify-email/:token`          | Verify email                                                   | Public   | P0       |
| `/projects`                     | Project list                                                   | Required | P0       |
| `/projects/:projectId`          | Redirect to `/projects/:projectId/board`                       | Required | P0       |
| `/projects/:projectId/board`    | Board. Search params: `task`, `assignee`, `q`                  | Required | P0       |
| `/projects/:projectId/tasks`    | List view. Search params: `status`, `assignee`, `page`, `task` | Required | P1       |
| `/projects/:projectId/members`  | Members                                                        | Required | P0       |
| `/projects/:projectId/notes`    | Notes. Search params: `page`, `note`                           | Required | P1       |
| `/projects/:projectId/settings` | Project settings (owner only)                                  | Required | P1       |
| `/account`                      | Account and change password                                    | Required | P1       |
| `*`                             | Not found                                                      | Any      | P0       |

The task drawer opens with the `task` search param on the board and on the list view. This makes a task link shareable: `/projects/abc/board?task=xyz`.

### 9.2 Navigation flow

```mermaid
flowchart LR
  L["/login"] -->|"success"| P["/projects"]
  RG["/register"] -->|"success"| VE["/verify-email"]
  L -->|"email not verified"| VE
  VE -. "email link" .-> VT["/verify-email/:token"]
  VT -->|"verified"| L
  L --> FP["/forgot-password"]
  FP -. "email link" .-> RP["/reset-password/:token"]
  RP -->|"success"| L
  P -->|"open project"| B["/projects/:id/board"]
  B <--> T["/projects/:id/tasks"]
  B --> M["/projects/:id/members"]
  B --> N["/projects/:id/notes"]
  B --> S["/projects/:id/settings"]
  B -->|"?task=id"| D["Task drawer"]
  T -->|"?task=id"| D
  P --> AC["/account"]
  S -->|"delete project"| P
```

---

## 10. App shell and layout

### 10.1 Layout (desktop, 1024 px and wider)

```
+---------------------------------------------------------------+
| Topbar: [logo] Project Camp     [● Live]  [theme] [avatar v]  |
+--------------+------------------------------------------------+
| Sidebar      | Page header: project name   [Board|List] [+]   |
|              |------------------------------------------------|
| Projects     |                                                |
|  > Alpha     |                 Page content                   |
|    Beta      |                                                |
|  + New       |                                                |
|              |                                                |
| In project:  |                                                |
|  Board       |                                                |
|  List        |                                                |
|  Members     |                                                |
|  Notes       |                                                |
|  Settings*   |                                                |
+--------------+------------------------------------------------+
* only for the owner
```

### 10.2 Requirements

| ID          | Requirement                                                                                                                                                                            | Priority |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-SHELL-01 | The sidebar must list the projects from the project list query (`["projects"]`, 14.2), sorted by `updatedAt`, newest first, on the client. The API sorts by `createdAt`.               | P0       |
| FR-SHELL-02 | The sidebar must show the project links (Board, List, Members, Notes, Settings) only on project routes. "Notes" shows from M5. "Settings" shows only if `can(role, "project.update")`. | P0       |
| FR-SHELL-03 | The topbar must show the connection status (section 15.9).                                                                                                                             | P0       |
| FR-SHELL-04 | The avatar menu must contain: username and email (read-only), "Account", "Log out".                                                                                                    | P0       |
| FR-SHELL-05 | Below 768 px, the sidebar must become a sheet that opens from a menu button.                                                                                                           | P1       |
| FR-SHELL-06 | The theme toggle must offer Light, Dark, and System. The app stores the choice in `localStorage`.                                                                                      | P1       |
| FR-SHELL-07 | Every page must set the document title: `<Page> · <Project> · Project Camp`.                                                                                                           | P0       |
| FR-SHELL-08 | The app must add `<meta name="robots" content="noindex">` to all authenticated routes.                                                                                                 | P0       |

---

## 11. Screens

Every screen must handle these states: loading, empty (if a list), error, and forbidden (if permissions apply). Section 17 defines the shared patterns.

### 11.1 Login (`/login`), P0

**Purpose:** start a session.

**Elements**

- Field "Email or username" (text, autofocus, `autocomplete="username"`).
- Field "Password" (password, `autocomplete="current-password"`, show/hide toggle).
- Button "Log in". Shows a spinner and stays disabled while the request runs.
- Link "Forgot password?" (P1).
- Link "Create an account".
- Button "Try the demo" (P1, FR-AUTH-11).

**Behavior**

| Case                                 | Result                                                                                                          |
| ------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Valid credentials                    | FR-AUTH-02, then go to the redirect path or `/projects`.                                                        |
| API returns 401                      | Show the form error "The email, username, or password is not correct." The API uses one message for both cases. |
| API returns 403 `EMAIL_NOT_VERIFIED` | Go to `/verify-email` (FR-AUTH-10).                                                                             |
| API returns 422                      | Show the field errors from `errors[]`.                                                                          |
| API returns 429                      | Show "Too many attempts. Wait one minute and try again." (after BE-28)                                          |
| Network error                        | Show "The server did not respond. Check your connection and try again."                                         |

**Acceptance criteria**

1. A user with valid credentials reaches `/projects` in one submit.
2. A wrong password and an unknown user show the same message.
3. Pressing Enter in any field submits the form.
4. After a session ends, a user who logs in returns to the page they were on.

### 11.2 Register (`/register`), P0

**Elements:** Email, Username, Password, Confirm password, button "Create account", link "Log in".

**Client validation** (must match the backend, see section 16):

| Field            | Rule                                                 | Message                       |
| ---------------- | ---------------------------------------------------- | ----------------------------- |
| Email            | Valid email                                          | "Enter a valid email."        |
| Username         | 3 or more characters. The app shows it in lowercase. | "Use 3 or more characters."   |
| Password         | 6 or more characters                                 | "Use 6 or more characters."   |
| Confirm password | Equal to Password                                    | "The passwords do not match." |

**Behavior**

| Case | Result                                                                                 |
| ---- | -------------------------------------------------------------------------------------- |
| 201  | FR-AUTH-06: go to `/verify-email?email=<email>`. No toast. The screen says what to do. |
| 409  | Form error: "This email or username is already in use."                                |
| 422  | Field errors.                                                                          |

### 11.3 Forgot password (`/forgot-password`), P1

**Elements:** Email field, button "Send reset link", link "Back to log in".

**Behavior:** after any response except a network error or 422, show the same message: "If an account uses this email, we sent a reset link. Check your inbox." The API returns 200 for known and unknown emails, so the UI does not tell them apart.

### 11.4 Reset password (`/reset-password/:token`), P1

**Elements:** New password, Confirm password, button "Set new password".

| Case | Result                                                                           |
| ---- | -------------------------------------------------------------------------------- |
| 200  | Go to `/login` with toast "Your password changed. Log in with the new password." |
| 404  | Show "This link is not valid or it expired." and a link to `/forgot-password`.   |

### 11.5 Verify email (`/verify-email/:token`), P0

The email link must open this frontend route (BE-08). The page calls `GET /users/verify-email/:token` on load, one time. The page is public. The user is normally logged out here (D-16), and can open the link on another device.

| State   | Display                                                                                                      |
| ------- | ------------------------------------------------------------------------------------------------------------ |
| Loading | "Verifying your email…" with a spinner                                                                       |
| 200     | Title "Your email is verified." Text "Log in to start using Project Camp." Button "Log in" (to `/login`).    |
| 400     | "This link is not valid or it expired." Button "Send a new link" (to `/verify-email`, 11.15). Link "Log in". |

In React development mode, effects run two times. The page must make sure that it sends the verify request only one time (use a mutation with a guard, or a ref).

### 11.6 Project list (`/projects`), P0

**Data:** `GET /projects?limit=100`. The response holds every project where the user is a member, with `myRole` and `memberCount`, newest `createdAt` first. The page sorts by `updatedAt` on the client (FR-SHELL-01). One query feeds this page and the sidebar.

**Layout:** a grid of project cards. 1 column on mobile, 2 on tablet, 3 on desktop.

**Project card**

- Name (1 line, truncate).
- Description (2 lines, truncate). If empty, show nothing.
- Role badge: Owner, Admin, or Member.
- Member count: "1 member" or "<n> members".
- "Updated <relative time>".
- The whole card is a link to the board.

**Actions:** button "New project" in the page header. It opens the create dialog (11.7).

**More than 100 projects:** if `pagination.hasNextPage` is true, show the text "This list shows your 100 newest projects." below the grid. Paging and search for projects are P2.

**States**

| State   | Display                                                                                                        |
| ------- | -------------------------------------------------------------------------------------------------------------- |
| Loading | 6 skeleton cards                                                                                               |
| Empty   | Title "No projects yet". Text "Create a project to start, or ask a teammate to add you." Button "New project". |
| Error   | Error state with "Retry"                                                                                       |

### 11.7 Create project dialog, P0

**Fields**

| Field       | Rule                                                                              | Message                         |
| ----------- | --------------------------------------------------------------------------------- | ------------------------------- |
| Name        | 3 to 100 characters, trimmed                                                      | "Use 3 to 100 characters."      |
| Description | Optional, trimmed. 1000 characters or fewer (the API checks it on create, BE-10). | "Use 1000 characters or fewer." |

**Behavior**

| Case | Result                                                                                       |
| ---- | -------------------------------------------------------------------------------------------- |
| 201  | Close the dialog. Invalidate the project list. Go to the new board. Toast "Project created." |
| 409  | Field error on Name: "You already have a project with this name."                            |

### 11.8 Board (`/projects/:projectId/board`), P0

**Purpose:** see and move tasks by status.

**Data**

- Project: `GET /projects/:projectId`
- Tasks: `GET /projects/:projectId/tasks?limit=100&sort=-updatedAt`. The API default sort is `-createdAt`, so the board must send `sort`.
- Members (for avatars and the assignee filter): `GET /projects/:projectId/members`

**Layout**

```
[Search tasks…] [Assignee: All v]                    [+ New task]
+-------------+-------------+-------------+-------------+
| Backlog  3  | To do    5  | In progress 2| Done     8  |
|-------------|-------------|-------------|-------------|
| [card]      | [card]      | [card]      | [card]      |
| [card]      | [card]      | [card]      | ...         |
| + Add task  | + Add task  | + Add task  | + Add task  |
+-------------+-------------+-------------+-------------+
```

**Task card**

- Title (2 lines, truncate).
- Assignee avatar from `assignedTo` (7.4 rule 2). If `assignedTo` is null, show a dashed circle.
- Subtask progress "2/5" with a small bar, from `subtaskCount` (P1). Hide if `total` is 0.
- The whole card opens the drawer (`?task=<id>`).
- A "more" menu (P1) with: "Move to" (submenu of statuses), "Copy link", "Delete" (if allowed).

**Requirements**

| ID          | Requirement                                                                                                                                                                                                              | Priority |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| FR-BOARD-01 | The board must show 4 columns in this order: Backlog, To do, In progress, Done. Each column header shows the task count.                                                                                                 | P0       |
| FR-BOARD-02 | In each column, tasks must be sorted by `updatedAt`, newest first.                                                                                                                                                       | P0       |
| FR-BOARD-03 | A user can drag a card to another column. The app sends `PATCH /tasks/:taskId` with the new `status`.                                                                                                                    | P0       |
| FR-BOARD-04 | The drag must use an optimistic update. If the request fails, the card returns to its old column, and the app shows the toast "The task did not move. Try again."                                                        | P0       |
| FR-BOARD-05 | Drag inside the same column must not send a request. The API has no order field.                                                                                                                                         | P0       |
| FR-BOARD-06 | Each column must have "+ Add task" at the bottom. It opens an inline title input. Enter creates the task with that column's status. Escape cancels. After create, the input stays open for the next task.                | P0       |
| FR-BOARD-07 | The search box must filter the loaded tasks by title, on the client, case-insensitive. Debounce: 150 ms. The value goes to the `q` search param.                                                                         | P0       |
| FR-BOARD-08 | The assignee filter must offer: All, Me, Unassigned, and each member. The value goes to the `assignee` search param (`me`, `unassigned`, or a user id). The filter runs on the client and compares with `assignedTo.id`. | P0       |
| FR-BOARD-09 | If `pagination.total` is more than 100, the board must show the notice "This board shows the 100 most recently updated tasks. Use the list view to see all tasks." with a link to the list view.                         | P0       |
| FR-BOARD-10 | Drag must work with a pointer, touch, and the keyboard (dnd-kit keyboard sensor).                                                                                                                                        | P1       |
| FR-BOARD-11 | The "Move to" menu must give a non-drag way to change status.                                                                                                                                                            | P1       |
| FR-BOARD-12 | Below 768 px, the board must show one column at a time, with status tabs on top.                                                                                                                                         | P1       |
| FR-BOARD-13 | When another member changes a task, the card must show a highlight for 2 seconds.                                                                                                                                        | P1       |
| FR-BOARD-14 | When the filters hide all tasks, the board must show "No tasks match the filters." and a "Clear filters" button.                                                                                                         | P0       |

**States**

| State                     | Display                                                                                 |
| ------------------------- | --------------------------------------------------------------------------------------- |
| Loading                   | 4 columns with 3 skeleton cards each                                                    |
| Empty project (0 tasks)   | Columns stay visible. In the Backlog column: "No tasks yet. Add the first task."        |
| 403 or 404 on the project | Not found state: "This project does not exist or you do not have access." (12.1 rule 5) |

### 11.9 List view (`/projects/:projectId/tasks`), P1

**Purpose:** see all tasks with server-side filters, sort, and pagination. This view shows that pagination works.

**Data:** `GET /projects/:projectId/tasks?page=&limit=20&status=&assignedTo=&sort=`

**Table columns:** Title, Status (badge), Assignee, Subtasks ("2/5", empty if 0), Updated. Clicking a row opens the drawer.

**Controls**

| Control         | Options                                                                                            | Search param | API query                                                |
| --------------- | -------------------------------------------------------------------------------------------------- | ------------ | -------------------------------------------------------- |
| Status filter   | All, or one status                                                                                 | `status`     | `status` (omit for All)                                  |
| Assignee filter | All, Me, Unassigned, or a member                                                                   | `assignee`   | `assignedTo`: the user id, `unassigned`, or omit for All |
| Sort            | Last updated (default), Newest, Oldest, Title A to Z                                               | `sort`       | `-updatedAt`, `-createdAt`, `createdAt`, `title`         |
| Pagination      | "Previous", "Page X of Y", "Next". Disable "Previous" if `!hasPrevPage`, "Next" if `!hasNextPage`. | `page`       | `page`                                                   |

"Me" maps to the current user's id from `["auth","me"]`. Y is `pagination.totalPages`, or 1 when it is 0.

**Requirements**

| ID         | Requirement                                                                                                                                       | Priority |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-LIST-01 | A filter or sort change must reset `page` to 1.                                                                                                   | P1       |
| FR-LIST-02 | While the next page loads, the table must keep the old rows visible (`placeholderData: keepPreviousData`).                                        | P1       |
| FR-LIST-03 | If `page` is larger than `pagination.totalPages` and `totalPages` is not 0, the app must go to the last page.                                     | P1       |
| FR-LIST-04 | A user with `task.delete` can select rows and delete them with one action (`DELETE /tasks` with `taskIds`). Show a confirm dialog with the count. | P2       |
| FR-LIST-05 | An invalid search param value (for example `status=foo`) must fall back to the default. Do not send it to the API (the API returns 422).          | P1       |

### 11.10 Task drawer, P0

**Opens from:** a card, a list row, or a URL with `?task=<id>`.

**Data:** the task from the board cache first (instant), then `GET /projects/:projectId/tasks/:taskId`. This returns `TaskDetail`, which holds `subtasks` and `subtaskCount`. The drawer does not call `GET .../subtasks` (D-19).

**Layout**

```
+------------------------------------------+
| [x]                         [link] [...] |
| Title (click to edit)                    |
|                                          |
| Status    [In progress v]                |
| Assignee  [@rafi v]                      |
| Created by rafi, 3 days ago  (createdBy) |
| Updated 2 hours ago                      |
|                                          |
| Description                              |
| [ textarea, plain text, auto-height ]    |
|                                          |
| Subtasks  2/5                    (P1)    |
| [x] Write tests                          |
| [ ] Deploy                               |
| + Add subtask                            |
|                                          |
|                      [Delete task]       |
+------------------------------------------+
```

**Requirements**

| ID         | Requirement                                                                                                                                                                   | Priority |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-TASK-01 | Title: click to edit. Enter or blur saves. Escape cancels. The app sends `PATCH` with `title` only.                                                                           | P0       |
| FR-TASK-02 | Status and Assignee are selects. A change saves at once with an optimistic update.                                                                                            | P0       |
| FR-TASK-03 | The assignee select must list only the project members, and the option "Unassigned". It sends `assignedTo: <user id>` or `assignedTo: null`.                                  | P0       |
| FR-TASK-04 | Description is a plain-text textarea. It saves on blur, and 1 second after the user stops typing. The app shows "Saving…" and then "Saved".                                   | P0       |
| FR-TASK-05 | The app must render the description as plain text. It must keep line breaks. It must not render HTML.                                                                         | P0       |
| FR-TASK-06 | "Delete task" shows only if `can(role, "task.delete")`. It opens a confirm dialog. After delete, the drawer closes, and the app shows the toast "Task deleted."               | P0       |
| FR-TASK-07 | "New task" in the page header opens the drawer in create mode. Fields: Title (required), Status (default: Backlog), Assignee, Description. Button "Create task".              | P0       |
| FR-TASK-08 | Escape, the close button, and a click outside the drawer close it. Closing removes `task` from the URL. Focus returns to the element that opened the drawer.                  | P0       |
| FR-TASK-09 | If the task does not exist (404), the app closes the drawer and shows the toast "This task does not exist or was deleted."                                                    | P0       |
| FR-TASK-10 | "Copy link" copies the full URL with `?task=<id>`. Toast: "Link copied."                                                                                                      | P1       |
| FR-TASK-11 | If a remote update arrives for the open task while the user edits a field, the app must not overwrite the field. It shows: "Another member changed this task. [Show latest]". | P1       |

**Field limits** (match the backend)

| Field       | Rule                                             |
| ----------- | ------------------------------------------------ |
| Title       | 1 to 250 characters, trimmed                     |
| Description | 0 to 5000 characters. Show a counter after 4500. |

### 11.11 Subtasks (inside the drawer), P1

| ID        | Requirement                                                                                                                                                                                            |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| FR-SUB-01 | The list comes from `TaskDetail.subtasks`. It must be sorted by `createdAt`, oldest first (the API order).                                                                                             |
| FR-SUB-02 | A checkbox toggles `isCompleted` with an optimistic update.                                                                                                                                            |
| FR-SUB-03 | Click on the title to edit it. Enter saves. Escape cancels. 1 to 250 characters.                                                                                                                       |
| FR-SUB-04 | "+ Add subtask" opens an inline input. Enter creates it and keeps the input open.                                                                                                                      |
| FR-SUB-05 | Each row has a delete button that shows on hover and on focus. Delete has no confirm dialog. It shows a toast with "Undo" for 5 seconds. Undo creates the subtask again with the same title and state. |
| FR-SUB-06 | The header shows "Subtasks done/total". A change updates `subtaskCount` in the detail cache and on the board card.                                                                                     |

### 11.12 Members (`/projects/:projectId/members`), P0

**Data:** `GET /projects/:projectId/members`. Not paginated. Each member has `user` with `id`, `username`, `fullname`, `email`, and `avatar`.

**Table columns:** Avatar and username, Email, Role, Joined (from `createdAt`, the date the membership was created), Actions.

**Requirements**

| ID        | Requirement                                                                                                                                                                                  | Priority |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-MEM-01 | Sort: owner first, then admins, then members. Inside each group, sort by username.                                                                                                           | P0       |
| FR-MEM-02 | The current user's row shows the label "You".                                                                                                                                                | P0       |
| FR-MEM-03 | Button "Add member" shows only if `can(role, "member.add")`. It opens a dialog with Email and Role (Admin or Member, default Member).                                                        | P0       |
| FR-MEM-04 | Add member results: 201 closes the dialog and shows "Member added."; 404 shows "No account uses this email. Ask the person to register first."; 409 shows "This person is already a member." | P0       |
| FR-MEM-05 | The Role cell is a select if `can(role, "member.updateRole", target)`. Otherwise it is a badge.                                                                                              | P1       |
| FR-MEM-06 | The Actions cell has "Remove" if `can(role, "member.remove", target)`. It opens a confirm dialog: "Remove <username> from <project>? They lose access at once."                              | P1       |
| FR-MEM-07 | The UI must not offer the role "Owner" in any select.                                                                                                                                        | P0       |
| FR-MEM-08 | Role change and remove must use `member.user.id` in the URL (`PUT` and `DELETE /members/:userId`), not the membership `member.id`.                                                           | P0       |

### 11.13 Project settings (`/projects/:projectId/settings`), P1

Only the owner can open this page. Other roles get the forbidden state.

**Sections**

1. **General:** Name and Description form, button "Save changes". The button is disabled until a field changes. 409 shows "You already have a project with this name."
2. **Danger zone:** "Delete project". The confirm dialog asks the user to type the project name. The delete button stays disabled until the text matches exactly. After delete: go to `/projects`, toast "Project deleted."

### 11.14 Account (`/account`), P1

**Sections**

1. **Profile** (read-only): avatar, username, email, "Member since <date>".
2. **Change password:** Current password, New password, Confirm new password. 400 shows "The current password is not correct." 200 clears the form and shows "Password changed."

### 11.15 Check your inbox (`/verify-email`), P0

**Purpose:** tell a new or unverified user to open the email link (section 8.6). The user is logged out on this screen.

**Opens from:** register (201), or login (403 `EMAIL_NOT_VERIFIED`). The `email` search param holds the address when the app knows it.

**Layout:** a centered card, like the login screen. There is no app shell and no sidebar.

**Elements**

- Title: "Check your inbox".
- Text with `email`: "We sent a verification link to <email>. Open the link to verify your email, then log in. The link expires in 20 minutes."
- Text without `email`: "We sent a verification link to your email. Open the link to verify your email, then log in. The link expires in 20 minutes."
- Button "Send a new link". Without `email`, it first shows an Email field. It calls `POST /users/resend-email-verification` with `{ email }`. After a send, the button shows "Sent" and stays disabled for 60 seconds. Toast: "If this email needs verification, we sent a new link."
- Button "I verified my email". It goes to `/login`.
- Link "Use another account". It goes to `/register`.

**Requirements**

| ID        | Requirement                                                                                                                                        | Priority |
| --------- | -------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-VER-01 | The screen must work for a logged-out user. It must not call `GET /users/me` or the guard.                                                         | P0       |
| FR-VER-02 | The app must accept the `email` search param only if it is a valid email. Otherwise it uses the text without `email`.                              | P0       |
| FR-VER-03 | A logged-in, verified user who opens `/verify-email` must go to `/projects`. The app checks only the cached `["auth","me"]`. It does not fetch it. | P0       |
| FR-VER-04 | The resend result must not show whether the account exists or is already verified. Every non-network response shows the same toast (BE-25).        | P0       |
| FR-VER-05 | Removed in 1.4.4: BE-25 is done, so "Send a new link" always shows.                                                                                | P0       |

### 11.16 Not found and error screens, P0

| Screen                     | Text                                           | Actions                    |
| -------------------------- | ---------------------------------------------- | -------------------------- |
| Not found                  | "This page does not exist."                    | "Go to projects"           |
| App error (error boundary) | "Something went wrong. We recorded the error." | "Reload", "Go to projects" |
| Offline at start           | "The server did not respond."                  | "Retry"                    |

The error boundary must send the error to Sentry.

---

### 11.17 Notes (`/projects/:projectId/notes`), P1

**Purpose:** shared plain-text notes for a project: decisions, links, meeting notes.

**Data:** `GET /projects/:projectId/notes?page=&limit=20`. Newest `createdAt` first. The API has no sort, filter, or search for notes.

**Layout**

```
[Notes]                                           [+ New note]
+-----------------------------------------------------------+
| Release checklist                                         |
| rafi · Updated 2 hours ago                                |
+-----------------------------------------------------------+
| ...                                                       |
+-----------------------------------------------------------+
            [Previous]   Page 1 of 3   [Next]
```

**Note row:** title (1 line, truncate), "<createdBy.username> · Updated <relative time>". The list response has no `content` (`NoteListItem`), so the row shows no preview; the sheet loads the full note. The whole row opens the note sheet (`?note=<id>`).

**Requirements**

| ID         | Requirement                                                                                                                                                                                          | Priority |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| FR-NOTE-01 | The list must paginate with "Previous", "Page X of Y", "Next" and the `page` search param. Keep the old rows visible while the next page loads (`keepPreviousData`). FR-LIST-03 applies.             | P1       |
| FR-NOTE-02 | "New note" opens a dialog with Title and Content, and the button "Create note". 201 closes the dialog, invalidates the notes list, and shows the toast "Note created."                               | P1       |
| FR-NOTE-03 | A row click opens a sheet on the right with the `note` search param. The sheet loads `GET .../notes/:noteId` and shows the title, content, creator, and dates.                                       | P1       |
| FR-NOTE-04 | Every member can edit a note (`note.update`). The sheet has Title and Content fields and the button "Save changes". The button is disabled until a field changes. 200 shows the toast "Note saved."  | P1       |
| FR-NOTE-05 | The app must render the content as plain text. It must keep line breaks. It must not render HTML or Markdown.                                                                                        | P1       |
| FR-NOTE-06 | "Delete note" shows only if `can(role, "note.delete")`. It opens a confirm dialog: "Delete <title>? You cannot undo this." After delete: close the sheet, invalidate the list, toast "Note deleted." | P1       |
| FR-NOTE-07 | If the note does not exist (404), close the sheet and show the toast "This note does not exist or was deleted."                                                                                      | P1       |
| FR-NOTE-08 | If the user closes the sheet with unsaved changes, show a confirm dialog: "Discard your changes?" with "Keep editing" and "Discard".                                                                 | P1       |
| FR-NOTE-09 | A user with `note.delete` can select rows and delete them with one action (`DELETE /notes` with `noteIds`).                                                                                          | P2       |

**Field limits** (match the backend)

| Field   | Rule                                             |
| ------- | ------------------------------------------------ |
| Title   | 1 to 250 characters, trimmed                     |
| Content | 1 to 5000 characters. Show a counter after 4500. |

**States**

| State                     | Display                                                                                                       |
| ------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Loading                   | 4 skeleton rows                                                                                               |
| Empty                     | Title "No notes yet". Text "Write down decisions, links, and meeting notes for your team." Button "New note". |
| Error                     | Error state with "Retry"                                                                                      |
| 403 or 404 on the project | Not found state (12.1 rule 5)                                                                                 |

**Real-time:** notes have no socket events in v1. `refetchOnWindowFocus` keeps them fresh. Note events are parked (24.1).

---

### 11.18 Landing (`/`), P1

**Purpose:** the first page a reviewer or a potential client sees. It explains the product in one screen and gets them into the demo in one click (Goal 4, UC-09). Added in 1.5.0 (D-22).

**Content (copy is written in the change that builds it, in the style of 17.3):**

1. Header: logo, "Log in", "Try the demo".
2. Hero: one sentence on what Project Camp does, a primary "Try the demo" button and a secondary "Create an account" link, and a real screenshot of the board.
3. Three short feature blocks with real product screens: the board with drag and drop, real-time updates from teammates, roles and members.
4. A short "How it is built" block for technical reviewers: Next.js, the OpenAPI contract pipeline, Socket.IO, Core Web Vitals. Links to the GitHub repos.
5. Footer: author name and portfolio link.

| ID        | Requirement                                                                                                                                            | Priority |
| --------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| FR-LAND-01 | The page is static (no API call on load), so it meets the `/login` budgets in 18.1.4.                                                                  | P1       |
| FR-LAND-02 | "Try the demo" uses the demo login of FR-AUTH-11. When the demo variables are missing, it goes to `/login`.                                            | P1       |
| FR-LAND-03 | The page does not check the session. "Log in" goes to `/login`; the route guard sends a logged-in user on to `/projects`.                             | P1       |
| FR-LAND-04 | Screenshots are real captures of the app with seed data, in light and dark, served with `next/image` and explicit sizes (no layout shift).            | P1       |

---

## 12. Permissions

### 12.1 Rules

1. The backend makes the final permission decision. The frontend hides or disables controls only to help the user.
2. The frontend must read the current user's role from `Project.myRole`. A project list item has `myRole`. `GET /projects/:projectId` sends the role beside the project as `role`, and `features/projects/api.ts` copies it into `Project.myRole`.
3. If a user cannot do an action, hide the control. Exception: show a disabled control with a tooltip when a hidden control would confuse the user (for example, the role select on the owner row).
4. If the API returns 403 for an action that the UI allowed, show the toast "You do not have permission to do this." Then invalidate the project and member queries, because the role probably changed.
5. A user who is not a member of a project gets 404 from every project endpoint (BE-26, done at backend commit `343cc9e`). A member who lacks the needed role still gets 403. The frontend must treat 403 and 404 from `GET /projects/:projectId` the same way, so it also works with an older backend: the not found state "This project does not exist or you do not have access."

### 12.2 Matrix

This matrix matches the backend code at backend PR #14 (commit `8883c25`). It differs from `PRD-v1.1.md` (section 23, D-05). Admins can manage other admins and members. Nobody can change or remove the owner.

| Action key          | Owner | Admin | Member | Extra condition                                  |
| ------------------- | ----- | ----- | ------ | ------------------------------------------------ |
| `project.view`      | ✓     | ✓     | ✓      |                                                  |
| `project.update`    | ✓     | ✗     | ✗      |                                                  |
| `project.delete`    | ✓     | ✗     | ✗      |                                                  |
| `member.view`       | ✓     | ✓     | ✓      |                                                  |
| `member.add`        | ✓     | ✓     | ✗      | New role must be `admin` or `member`             |
| `member.updateRole` | ✓     | ✓     | ✗      | Target is not the owner and not the current user |
| `member.remove`     | ✓     | ✓     | ✗      | Target is not the owner and not the current user |
| `task.view`         | ✓     | ✓     | ✓      |                                                  |
| `task.create`       | ✓     | ✓     | ✓      |                                                  |
| `task.update`       | ✓     | ✓     | ✓      |                                                  |
| `task.delete`       | ✓     | ✓     | ✗      | Also bulk delete                                 |
| `subtask.view`      | ✓     | ✓     | ✓      |                                                  |
| `subtask.create`    | ✓     | ✓     | ✓      |                                                  |
| `subtask.update`    | ✓     | ✓     | ✓      |                                                  |
| `subtask.delete`    | ✓     | ✓     | ✓      | Also bulk delete                                 |
| `note.view`         | ✓     | ✓     | ✓      |                                                  |
| `note.create`       | ✓     | ✓     | ✓      |                                                  |
| `note.update`       | ✓     | ✓     | ✓      |                                                  |
| `note.delete`       | ✓     | ✓     | ✗      | Also bulk delete                                 |

### 12.3 Helper

```ts
type Action =
  | "project.view"
  | "project.update"
  | "project.delete"
  | "member.view"
  | "member.add"
  | "member.updateRole"
  | "member.remove"
  | "task.view"
  | "task.create"
  | "task.update"
  | "task.delete"
  | "subtask.view"
  | "subtask.create"
  | "subtask.update"
  | "subtask.delete"
  | "note.view"
  | "note.create"
  | "note.update"
  | "note.delete";

function can(
  role: ProjectRole | undefined,
  action: Action,
  ctx?: { targetRole?: ProjectRole; targetUserId?: ID; currentUserId?: ID },
): boolean;
```

- `can` must return false when `role` is undefined.
- The matrix must live in one object in `lib/permissions.ts`.
- Unit tests must cover every row of the matrix, plus the owner and self conditions.

---

## 13. API contract

### 13.1 Base

- Base URL: `${API_URL}/api/v1`. Example: `https://api.camp.mhrafi.dev/api/v1`.
- Request body: JSON. Header `Content-Type: application/json`.
- Every request sends `credentials: "include"`.
- Every mutation sends the header `X-Socket-Id: <socket.id>` when the socket is connected (RT-08, BE-15).
- The API CORS config allows `Authorization`, `Content-Type`, `X-Request-Id` and `X-Socket-Id` (BE-15, done). Both headers sit behind one flag in `lib/api-client.ts`, which is on. `X-Socket-Id` is only set while a socket is connected, so it is not sent until BE-18.
- The spec is at `${API_URL}/api/v1/openapi.json`. Path params that are ids must be 24-character hex strings. Other values return 422.

### 13.2 Response envelope

Success:

```json
{ "statusCode": 200, "success": true, "message": "Success", "data": {} }
```

Error:

```json
{
  "statusCode": 422,
  "success": false,
  "code": "VALIDATION_FAILED",
  "message": "Received data is not valid",
  "errors": [{ "field": "title", "message": "Task title is required" }],
  "data": null
}
```

The `errors` array is always present. It can contain objects (`{ field, message }`, from Zod, status 422) or strings (from Mongoose, status 400). It is often empty. The API client must support all three cases. Other statuses that the API can send: 413 (body larger than 16 kB).

**Error codes (BE-20).** The frontend must use `code` for decisions, not `message`. Messages are for people and can change.

| Code                 | Status   | Frontend use             |
| -------------------- | -------- | ------------------------ |
| `VALIDATION_FAILED`  | 400, 422 | Field errors             |
| `UNAUTHORIZED`       | 401      | Refresh flow             |
| `EMAIL_NOT_VERIFIED` | 403      | Verification gate (8.6)  |
| `FORBIDDEN`          | 403      | Forbidden state or toast |
| `NOT_FOUND`          | 404      | Not found state or toast |
| `CONFLICT`           | 409      | Field error              |
| `RATE_LIMITED`       | 429      | Toast                    |
| `INTERNAL`           | 500      | Error state, Sentry      |

### 13.3 API client error type

```ts
class ApiError extends Error {
  status: number; // 0 for a network error
  code: string; // from the API, or "NETWORK_ERROR"
  message: string; // the API message, or a fallback
  fieldErrors: Record<string, string>; // from errors[] with a field
  formErrors: string[]; // from errors[] without a field
}
```

Forms must call `applyServerErrors(form, error)`. This helper puts each `fieldErrors` entry on the form field with the same name. Other messages go to the form error area.

### 13.4 Endpoints

All paths are relative to `${API_URL}/api/v1`. This table matches `openapi/openapi.json` at backend PR #14 (commit `8883c25`). The generated SDK function has the name in the `operationId` column. "Response `data`" is the content of the `data` field in the envelope (13.2). Gaps that remain are `BE-` items in section 21. If a gap still exists when the frontend needs the endpoint, the feature API function converts the data, and the PR names the `BE-` item (D-10).

**Auth (`/users`)**

| Method and path                              | `operationId`             | Used by          | Request                                           | Response `data`                       | Notes                                                                                                                              |
| -------------------------------------------- | ------------------------- | ---------------- | ------------------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| `POST /users/register`                       | `registerUser`            | Register         | `{ email, username, password }`                   | `{ user: CurrentUser }`               | 201. No cookies, no session. Sends the verification email. 409 duplicate email or username.                                        |
| `POST /users/login`                          | `loginUser`               | Login            | `{ email, password }` or `{ username, password }` | `{ user, accessToken, refreshToken }` | Sets cookies. 401 with one message for an unknown user or a wrong password. 403 `EMAIL_NOT_VERIFIED`. 400 if no email or username. |
| `POST /users/logout`                         | `logoutUser`              | Avatar menu      | none                                              | `{}`                                  | Ends the session of this device only. Clears cookies.                                                                              |
| `POST /users/logout-all`                     | `logoutAllDevices`        | Account          | none                                              | `{}`                                  | Ends all sessions of the user. Clears cookies.                                                                                     |
| `GET /users/me`                              | `getCurrentUser`          | Guard, shell     | none                                              | `CurrentUser` (not wrapped)           |                                                                                                                                    |
| `POST /users/refresh-token`                  | `refreshAccessToken`      | API client       | none (cookie)                                     | `{ accessToken, refreshToken }`       | Sets cookies. Replaces the refresh token. 401 if the token is not valid, is old, or its session ended.                             |
| `POST /users/change-password`                | `changePassword`          | Account          | `{ oldPassword, newPassword }`                    | `{}`                                  | 400 wrong current password. Ends the sessions of all other devices. The current session stays.                                     |
| `POST /users/resend-email-verification`      | `resendEmailVerification` | Check your inbox | `{ email }`                                       | `{}`                                  | Public. Always 200 with one message, for unknown, unverified, and verified emails. 429 when rate limited.                          |
| `GET /users/verify-email/:verificationToken` | `verifyEmail`             | Verify page      | none                                              | `{ isEmailVerified: true }`           | Public. 400 not valid or expired.                                                                                                  |
| `POST /users/forgot-password`                | `forgotPassword`          | Forgot           | `{ email }`                                       | `{}`                                  | Always 200, for known and unknown emails.                                                                                          |
| `POST /users/reset-password/:resetToken`     | `resetPassword`           | Reset            | `{ newPassword }`                                 | `{}`                                  | 404 not valid or expired. Ends all sessions.                                                                                       |

**Projects**

| Method and path               | `operationId`   | Used by               | Request                                                  | Response `data`                               | Notes                                                                                          |
| ----------------------------- | --------------- | --------------------- | -------------------------------------------------------- | --------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `GET /projects`               | `listProjects`  | Project list, sidebar | Query: `page` (default 1), `limit` (default 20, max 100) | `{ projects: ProjectListItem[], pagination }` | Every project where the user is a member. Newest `createdAt` first. The app sends `limit=100`. |
| `POST /projects`              | `createProject` | Create dialog         | `{ name, description? }`                                 | `{ id, name }`                                | 201. 409 if the user already has a project with this name.                                     |
| `GET /projects/:projectId`    | `getProject`    | Every project route   | none                                                     | `{ project: Project, role: ProjectRole }`     | Any member. 404 for a non-member or unknown project (BE-26).                            |
| `PATCH /projects/:projectId`  | `updateProject` | Settings              | `{ name?, description? }`                                | `{ project: Project }`                        | Owner only. 409 duplicate name. The response has no `myRole`: keep the cached role. |
| `DELETE /projects/:projectId` | `deleteProject` | Settings              | none                                                     | `{}`                                          | Owner only. Deletes members, tasks, subtasks, and notes.                                       |

**Members**

| Method and path                               | `operationId`  | Used by                | Request           | Response `data`         | Notes                                                                                          |
| --------------------------------------------- | -------------- | ---------------------- | ----------------- | ----------------------- | ---------------------------------------------------------------------------------------------- |
| `GET /projects/:projectId/members`            | `listMembers`  | Members, board, drawer | none              | `{ members: Member[] }` | Not paginated.                                                                                 |
| `POST /projects/:projectId/members`           | `addMember`    | Add member             | `{ email, role }` | `{ id }`                | Owner or admin. `role` is `admin` or `member`. 404 email not registered. 409 already a member. |
| `PUT /projects/:projectId/members/:userId`    | `updateMember` | Role select            | `{ role }`        | `{}`                    | Owner or admin. `:userId` is `member.user.id`. 403 for the owner or self. 404 not a member.    |
| `DELETE /projects/:projectId/members/:userId` | `removeMember` | Remove                 | none              | `{}`                    | Same rules as `PUT`. Sets `assignedTo: null` on the tasks of that user.                        |

**Tasks**

| Method and path                             | `operationId` | Used by                  | Request                                                                                                | Response `data`                         | Notes                                                                                                 |
| ------------------------------------------- | ------------- | ------------------------ | ------------------------------------------------------------------------------------------------------ | --------------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `GET /projects/:projectId/tasks`            | `listTasks`   | Board, list              | Query: `page`, `limit` (default 20, max 100), `status`, `assignedTo` (user id or `unassigned`), `sort` | `{ tasks: TaskListItem[], pagination }` | `sort`: `createdAt`, `-createdAt` (default), `updatedAt`, `-updatedAt`, `title`, `-title`.            |
| `POST /projects/:projectId/tasks`           | `createTask`  | Quick add, create drawer | `{ title, status?, assignedTo?, description? }`                                                        | `{ task: Task }`                        | 201. Default status `backlog`. 400 if `assignedTo` is not a member. No `subtaskCount` (it is 0 of 0). |
| `DELETE /projects/:projectId/tasks`         | `deleteTasks` | Bulk delete (P2)         | `{ taskIds }`                                                                                          | `{ deletedCount }`                      | Owner or admin. 404 if no task matched.                                                               |
| `GET /projects/:projectId/tasks/:taskId`    | `getTask`     | Drawer                   | none                                                                                                   | `{ task: TaskDetail }`                  | Holds `subtaskCount` and `subtasks` (oldest first).                                                   |
| `PATCH /projects/:projectId/tasks/:taskId`  | `updateTask`  | Drawer, drag             | Any subset of the create fields. At least one field.                                                   | `{ task: Task }`                        | `assignedTo: null` unassigns. No `subtaskCount` or `subtasks`: keep the cached values (14.3).         |
| `DELETE /projects/:projectId/tasks/:taskId` | `deleteTask`  | Drawer                   | none                                                                                                   | `{ deletedCount }`                      | Owner or admin. Also deletes the subtasks.                                                            |

**Subtasks** (base: `/projects/:projectId/tasks/:taskId/subtasks`). Every member can do every subtask action.

| Method and path                  | `operationId`    | Used by          | Request                    | Response `data`           | Notes                      |
| -------------------------------- | ---------------- | ---------------- | -------------------------- | ------------------------- | -------------------------- |
| `GET .../subtasks`               | `listSubtasks`   | Not used (D-19)  | none                       | `{ subtasks: Subtask[] }` | Oldest first.              |
| `POST .../subtasks`              | `createSubtask`  | Add subtask      | `{ title, isCompleted? }`  | `{ subtask }`             | 201                        |
| `GET .../subtasks/:subtaskId`    | `getSubtask`     | Not used         | none                       | `{ subtask }`             |                            |
| `PATCH .../subtasks/:subtaskId`  | `updateSubtask`  | Toggle, rename   | `{ title?, isCompleted? }` | `{ subtask }`             |                            |
| `DELETE .../subtasks/:subtaskId` | `deleteSubtask`  | Delete           | none                       | `{}`                      |                            |
| `DELETE .../subtasks`            | `deleteSubtasks` | Bulk delete (P2) | `{ subtaskIds }`           | `{ deletedCount }`        | 404 if no subtask matched. |

**Notes** (base: `/projects/:projectId/notes`)

| Method and path            | `operationId` | Used by          | Request                | Response `data`                 | Notes                                   |
| -------------------------- | ------------- | ---------------- | ---------------------- | ------------------------------- | --------------------------------------- |
| `GET .../notes`            | `listNotes`   | Notes list       | Query: `page`, `limit` | `{ notes: NoteListItem[], pagination }` | Any member. Newest `createdAt` first. No `content`. |
| `POST .../notes`           | `createNote`  | New note dialog  | `{ title, content }`   | `{ note }`                      | 201. Any member.                        |
| `DELETE .../notes`         | `deleteNotes` | Bulk delete (P2) | `{ noteIds }`          | `{ deletedCount }`              | Owner or admin. 404 if no note matched. |
| `GET .../notes/:noteId`    | `getNote`     | Note sheet       | none                   | `{ note }`                      | Any member.                             |
| `PATCH .../notes/:noteId`  | `updateNote`  | Note sheet       | `{ title?, content? }` | `{ note }`                      | Any member.                             |
| `DELETE .../notes/:noteId` | `deleteNote`  | Note sheet       | none                   | `{ deletedCount }`              | Owner or admin.                         |

**Health and spec**

| Method and path     | `operationId` | Used by                                        |
| ------------------- | ------------- | ---------------------------------------------- |
| `GET /health`       | `healthCheck` | Post-deploy smoke test, offline screen "Retry" |
| `GET /openapi.json` | none          | `pnpm api:pull`, contract drift check          |

### 13.5 Type sharing: the contract pipeline

**Decision (D-12).** An OpenAPI 3.1 spec is the contract between the backend and the frontend. The backend makes the spec from its Zod schemas. The frontend makes TypeScript types and SDK functions from the spec with hey-api. Nobody writes API types by hand.

```mermaid
flowchart LR
  subgraph API["Backend repo: project-camp"]
    Z["Zod schemas: request and response"] --> GEN["pnpm openapi:generate (zod-openapi)"]
    GEN --> SPEC["openapi.json (committed)"]
    SPEC --> SERVE["GET /api/v1/openapi.json and docs at /api/v1/docs"]
  end
  subgraph WEB["Frontend repo: project-camp-ui"]
    PULL["pnpm api:pull"] --> PIN["openapi/openapi.json (pinned copy)"]
    PIN --> HEY["pnpm api:generate (hey-api)"]
    HEY --> OUT["src/api/generated: types, SDK, client"]
    OUT --> TC["pnpm typecheck shows every break"]
  end
  SERVE --> PULL
```

**Why this design**

1. The backend spec is the one source. Types cannot drift without a visible diff.
2. The response shapes are checked by backend contract tests. Secret fields (for example `forgotPasswordToken`, BE-19) never leave the API: the controllers select them out.
3. The API gets public docs at `/api/v1/docs`. Reviewers can read the API without the code.
4. FastAPI makes OpenAPI specs by default. The same frontend pipeline works for the Python project in Phase 1.

**Backend side (BE-23)**

| Rule          | Detail                                                                                                                                                                                                                                   |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Schemas       | Every endpoint has a Zod schema for params, query, body, and each response status. The response schemas use the types in section 7.4.                                                                                                    |
| Serialization | Controllers do not send responses through the response schemas; they send Mongoose documents (`toJSON` drops `_id` and secret fields, BE-19). Contract tests in `tests/contract` check that the response shapes match the spec. |
| Generator     | `zod-openapi` or `@asteasolutions/zod-to-openapi`. Check that the version supports Zod v4.                                                                                                                                               |
| `operationId` | Every operation has a stable camelCase `operationId`, for example `listTasks`, `updateTask`. The SDK function names come from it.                                                                                                        |
| Auth          | One security scheme, `cookieAuth` (type `apiKey`, in `cookie`, name `accessToken`).                                                                                                                                                      |
| Errors        | One shared `ApiErrorResponse` schema with `code` (13.2).                                                                                                                                                                                 |
| Socket events | With BE-18: put the event payload schemas from section 15.7 in `components.schemas`, named `Event<Name>`, for example `EventTaskUpdated`. OpenAPI does not describe sockets, but this puts the event types in the same generated output. |
| Output        | `pnpm openapi:generate` writes `openapi.json` to the repo. Run it after a schema change; CI does not yet check that the committed file is current. |
| Docs          | Serve the spec at `GET /api/v1/openapi.json` and a Scalar docs UI at `/api/v1/docs` (both done). |

**Frontend side**

| Rule                  | Detail                                                                                                                                                                                |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Generator             | `@hey-api/openapi-ts`, configured in `openapi-ts.config.ts`. Input: `openapi/openapi.json`. Output: `src/api/generated`.                                                              |
| Plugins               | The fetch client, TypeScript types, and SDK functions. Check the plugin names in the current hey-api docs.                                                                            |
| TanStack Query plugin | Do not use it. The query keys must follow section 14.2, so that one call invalidates all data of a project. The generated keys do not support this.                                   |
| Zod plugin            | P1. Use the generated Zod schemas to check responses in development only. A failed check logs a contract error in the console.                                                        |
| Client setup          | `lib/api-client.ts` sets `baseUrl` from `env.ts`, `credentials: "include"`, and a custom `fetch` that runs the refresh flow (8.4). Interceptors add `X-Request-Id` and `X-Socket-Id`. |
| Scripts               | `api:pull` downloads the spec from `API_SPEC_URL` (local API or production) to `openapi/openapi.json`. `api:generate` runs hey-api.                                                   |
| Commit                | Commit `openapi/openapi.json` and `src/api/generated`. Reviewers then see contract changes in the PR diff.                                                                            |

**Example**

```ts
// features/board/api.ts
import { listTasks } from "@/api/generated/sdk.gen";
import type { Page, TaskListItem } from "@/types/api";

export async function fetchBoardTasks(
  projectId: string,
): Promise<Page<TaskListItem>> {
  const res = await listTasks({
    path: { projectId },
    query: { limit: 100, sort: "-updatedAt" },
    throwOnError: true,
  });
  const { tasks, pagination } = res.data.data; // unwrap the envelope
  return { items: tasks, pagination };
}
```

**Contract change process**

1. Change the backend schemas. Run `pnpm openapi:generate`. Merge and deploy the backend.
2. In the frontend, run `pnpm api:pull` and `pnpm api:generate`. Fix the type errors. Merge.
3. Backend changes must be additive first: add a new field, deploy, move the frontend to it, then remove the old field in a later release ("expand, then contract"). This keeps production working between steps 1 and 2.

**Drift check (P1).** A CI job runs on every frontend PR and every day. It downloads the production spec and compares it with `openapi/openapi.json`. If they differ, the job fails with the message "The API contract changed. Run pnpm api:pull and pnpm api:generate."

**Alternatives that were considered**

| Option                                   | Why not chosen                                                                                             |
| ---------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| `openapi-typescript` + `openapi-fetch`   | A good, lighter option (types only, no SDK functions). Keep it as the fallback if hey-api causes problems. |
| Shared `packages/contract` in a monorepo | Needs a monorepo (D-07). Works only for TypeScript backends, so it does not help the Python project.       |
| tRPC or ts-rest                          | Needs a rewrite of the Express routes. TypeScript only.                                                    |
| Hand-written types                       | They drift from the API with no warning.                                                                   |

---

## 14. Data fetching and caching

### 14.1 Query client defaults

| Option                 | Value                                    | Reason                                        |
| ---------------------- | ---------------------------------------- | --------------------------------------------- |
| `staleTime`            | 30 seconds                               | The socket keeps data fresh. Fewer refetches. |
| `gcTime`               | 5 minutes                                | Default.                                      |
| `retry`                | 2 for network errors and 5xx. 0 for 4xx. | A 4xx does not change when you retry it.      |
| `refetchOnWindowFocus` | true                                     | Covers missed socket events.                  |
| `refetchOnReconnect`   | true                                     | Covers missed socket events.                  |

### 14.2 Query keys

All keys come from one factory in each feature's `queries.ts`.

| Key                                                                          | Data                             | Endpoint                                  |
| ---------------------------------------------------------------------------- | -------------------------------- | ----------------------------------------- |
| `["auth","me"]`                                                              | `CurrentUser`                    | `GET /users/me`                           |
| `["projects"]`                                                               | `Page<ProjectListItem>`          | `GET /projects?limit=100`                 |
| `["projects", projectId]`                                                    | `Project`                        | `GET /projects/:projectId`                |
| `["projects", projectId, "members"]`                                         | `Member[]`                       | `GET .../members`                         |
| `["projects", projectId, "tasks", "board"]`                                  | `Page<TaskListItem>` (limit 100) | `GET .../tasks?limit=100&sort=-updatedAt` |
| `["projects", projectId, "tasks", "list", { status, assignee, sort, page }]` | `Page<TaskListItem>`             | `GET .../tasks?...`                       |
| `["projects", projectId, "tasks", taskId]`                                   | `TaskDetail`                     | `GET .../tasks/:taskId`                   |
| `["projects", projectId, "notes", "list", { page }]`                         | `Page<Note>`                     | `GET .../notes?page=&limit=20`            |
| `["projects", projectId, "notes", noteId]`                                   | `Note`                           | `GET .../notes/:noteId`                   |

Subtasks have no key of their own. They live in the task detail (D-19).

`invalidateQueries({ queryKey: ["projects", projectId] })` refreshes everything for one project. Use it after a reconnect.

### 14.3 Mutations

| Mutation                                    | Optimistic?                                        | On success                                                                                                                                   | On error                       |
| ------------------------------------------- | -------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------ |
| Create project                              | No                                                 | Invalidate `["projects"]`. Navigate to the board.                                                                                            | Form errors                    |
| Update project                              | No                                                 | Set `["projects", id]`. Invalidate `["projects"]`.                                                                                           | Form errors                    |
| Delete project                              | No                                                 | Remove `["projects", id]`. Invalidate `["projects"]`. Navigate.                                                                              | Toast                          |
| Add member                                  | No                                                 | Invalidate members                                                                                                                           | Form errors                    |
| Update role                                 | Yes                                                | Invalidate members                                                                                                                           | Revert, toast                  |
| Remove member                               | Yes                                                | Invalidate members and the board                                                                                                             | Revert, toast                  |
| Create task                                 | No (quick add shows a pending card at 60% opacity) | Insert into the board cache with `subtaskCount: { total: 0, done: 0 }`. Invalidate list queries.                                             | Remove the pending card, toast |
| Update task (drag, status, assignee, title) | Yes                                                | Merge the response into the board and detail caches. Keep the cached `subtaskCount` and `subtasks`, because the response does not hold them. | Revert both, toast             |
| Update description                          | No (autosave state)                                | Merge into the caches, as for update task                                                                                                    | Show "Not saved. Retry"        |
| Delete task                                 | No                                                 | Remove from caches. Invalidate list queries.                                                                                                 | Toast                          |
| Create, update, or delete subtask           | Yes                                                | Update `subtasks` in the detail cache. Update `subtaskCount` in the detail cache and the board cache.                                        | Revert, toast                  |
| Create note                                 | No                                                 | Invalidate the notes list.                                                                                                                   | Form errors                    |
| Update note                                 | No                                                 | Set the note detail. Invalidate the notes list.                                                                                              | Form errors                    |
| Delete note                                 | No                                                 | Remove the note detail. Invalidate the notes list.                                                                                           | Toast                          |

**Optimistic update recipe (for every "Yes" row)**

1. `cancelQueries` for the affected keys.
2. Save the previous data.
3. Write the new data with `setQueryData`.
4. On error: write the previous data back. Show a toast.
5. On settled: do not invalidate the board if the response already holds the full entity. Merge the response into the cache (keep fields that the response does not hold, for example `subtaskCount`).

---

## 15. Real-time updates

### 15.1 Status

The Socket.IO server (BE-18) does not exist yet. The backend builds it after the frontend has auth with the refresh flow, the project list, the board, and the members page (milestones M1 to M3). The backend needs a working client to test against (`backlog.md` section 5). Until then, `refetchOnWindowFocus` and `refetchOnReconnect` keep the data fresh, and the topbar does not show the connection status.

This section is the contract. The backend must follow it. If the contract must change, update this section first.

### 15.2 Goals

| ID    | Requirement                                                                                                             | Priority |
| ----- | ----------------------------------------------------------------------------------------------------------------------- | -------- |
| RT-01 | A change by one member must appear for the other members on the same project in under 1 second, on a normal connection. | P0       |
| RT-02 | The app must never show data from a project that the user cannot access.                                                | P0       |
| RT-03 | After a reconnect, the app must show the current server state. Missed events must not cause wrong data.                 | P0       |
| RT-04 | The user who made a change must not receive their own event (no double update, no flicker).                             | P0       |

### 15.3 Connection

| Item     | Value                                                                                            |
| -------- | ------------------------------------------------------------------------------------------------ |
| Library  | `socket.io-client` v4                                                                            |
| URL      | `SOCKET_URL` (same origin as the API)                                                            |
| Path     | `/socket.io`                                                                                     |
| Options  | `{ withCredentials: true, transports: ["websocket"], autoConnect: false }`                       |
| Auth     | The browser sends the `accessToken` cookie in the handshake. The server checks it in `io.use()`. |
| Instance | One socket per browser tab. Create it in `features/realtime/socket.ts`.                          |

| ID    | Requirement                                                                                                                                                                                                                                                        | Priority |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| RT-05 | The app must connect after `["auth","me"]` succeeds and `isEmailVerified` is true. The app must disconnect on logout and on session end.                                                                                                                           | P0       |
| RT-06 | On `connect_error` with message `UNAUTHORIZED`, the app must run the refresh flow (8.4) one time, then connect again. If the refresh fails, end the session (FR-AUTH-09). On `connect_error` with message `EMAIL_NOT_VERIFIED`, apply the verification gate (8.6). | P0       |
| RT-07 | On other connection errors, Socket.IO retries with backoff (default 1 s up to 5 s, with jitter). The app must not add its own retry loop.                                                                                                                          | P0       |
| RT-08 | The API client must send `X-Socket-Id` on every mutation while connected. The server uses it to skip the sender (RT-04).                                                                                                                                           | P0       |

### 15.4 Lifecycle

```mermaid
stateDiagram-v2
  [*] --> Idle
  Idle --> Connecting: current user loaded
  Connecting --> Connected: connect
  Connecting --> AuthFailed: connect_error UNAUTHORIZED
  AuthFailed --> Connecting: refresh succeeded (one retry)
  AuthFailed --> Idle: refresh failed, session ends
  Connected --> InRoom: project join ack ok
  InRoom --> Connected: project leave
  Connected --> Reconnecting: network lost
  InRoom --> Reconnecting: network lost
  Reconnecting --> Connected: reconnect, then rejoin room and invalidate project data
  Connected --> Idle: logout
  InRoom --> Idle: logout
```

### 15.5 Rooms

| Room                  | Who joins                                 | How                                                             |
| --------------------- | ----------------------------------------- | --------------------------------------------------------------- |
| `user:<userId>`       | Every socket of that user                 | The server adds the socket on connect. The client does nothing. |
| `project:<projectId>` | Sockets of members that view that project | The client emits `project:join`                                 |

**Client to server**

| Event           | Payload         | Ack                                                                  |
| --------------- | --------------- | -------------------------------------------------------------------- |
| `project:join`  | `{ projectId }` | `{ ok: true }` or `{ ok: false, error: "FORBIDDEN" \| "NOT_FOUND" }` |
| `project:leave` | `{ projectId }` | `{ ok: true }`                                                       |

| ID    | Requirement                                                                                                                                                                                                            | Priority |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| RT-09 | The app must emit `project:join` when the user enters any `/projects/:projectId/*` route, and `project:leave` when the user leaves the project. Moving between board, list, and members must not leave and join again. | P0       |
| RT-10 | The server must check membership on `project:join`. The client must not assume access.                                                                                                                                 | P0       |
| RT-11 | After a reconnect, the app must join the current project room again and call `invalidateQueries(["projects", projectId])` and `invalidateQueries(["projects"])`.                                                       | P0       |
| RT-12 | If the join ack is not `ok`, the app must not retry. The REST queries show the forbidden or not found state.                                                                                                           | P0       |

### 15.6 Event envelope

Every server-to-client event uses this shape:

```ts
interface RealtimeEvent<T extends string, P> {
  eventId: string; // unique, used to remove duplicates
  type: T; // same as the event name
  projectId: ID;
  actor: UserSummary;
  occurredAt: string; // ISO 8601
  payload: P;
}
```

The server must send an event only after the database write commits.

### 15.7 Event catalog and client handling

**Project room events**

| Event                  | Payload                            | Client action                                                                                                                                                        | Priority |
| ---------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `task:created`         | `{ task: Task }`                   | Add to the board cache if missing. Invalidate list queries.                                                                                                          | P0       |
| `task:updated`         | `{ task: Task }`                   | Merge into the board cache and the detail cache (keep the cached `subtaskCount`). Highlight the card (FR-BOARD-13). If the drawer edits this task, apply FR-TASK-11. | P0       |
| `task:deleted`         | `{ taskId: ID }`                   | Remove from the caches. If the drawer shows this task, close it and show the toast "<actor> deleted this task."                                                      | P0       |
| `task:bulk-deleted`    | `{ taskIds: ID[] }`                | Same as `task:deleted`, for each id.                                                                                                                                 | P1       |
| `subtask:created`      | `{ subtask: Subtask }`             | Add to `subtasks` in the detail cache. Update `subtaskCount`.                                                                                                        | P1       |
| `subtask:updated`      | `{ subtask: Subtask }`             | Replace in `subtasks` in the detail cache. Update `subtaskCount`.                                                                                                    | P1       |
| `subtask:deleted`      | `{ subtaskId: ID, taskId: ID }`    | Remove from `subtasks` in the detail cache. Update `subtaskCount`.                                                                                                   | P1       |
| `subtask:bulk-deleted` | `{ subtaskIds: ID[], taskId: ID }` | Same as above, for each id.                                                                                                                                          | P2       |
| `member:added`         | `{ member: Member }`               | Invalidate the members query.                                                                                                                                        | P1       |
| `member:updated`       | `{ member: Member }`               | Invalidate the members query. If the member is the current user, invalidate `["projects", projectId]` (the role changed).                                            | P1       |
| `member:removed`       | `{ userId: ID }`                   | Invalidate the members query and the board query (tasks were unassigned).                                                                                            | P1       |
| `project:updated`      | `{ project: Project }`             | Set `["projects", id]`. Update the item in `["projects"]`.                                                                                                           | P1       |
| `project:deleted`      | `{ projectId: ID }`                | Remove the caches. If the user is in this project, go to `/projects` with the toast "<actor> deleted this project."                                                  | P1       |

**User room events**

| Event                    | Payload                                  | Client action                                                                                                                                                                                            | Priority |
| ------------------------ | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| `project:access-granted` | `{ project: Project }`                   | Invalidate `["projects"]`. Toast: "<actor> added you to <project>."                                                                                                                                      | P1       |
| `project:access-revoked` | `{ projectId: ID, projectName: string }` | Remove the project caches. If the user is in this project, go to `/projects`. Toast: "You no longer have access to <projectName>." The server must also remove the user's sockets from the project room. | P1       |

### 15.8 Real-time flow example

```mermaid
sequenceDiagram
  actor UA as User A
  participant WA as Web app A
  participant API as API
  participant WB as Web app B
  actor UB as User B
  UA->>WA: Drag task to Done
  WA->>WA: Optimistic update in the cache
  WA->>API: PATCH /tasks/:id, status done, X-Socket-Id
  API->>API: Check role, save task
  API-->>WA: 200 task
  WA->>WA: Write the response to the cache
  API--)WB: task:updated to room project:id, except socket A
  WB->>WB: Replace the task in the cache
  WB-->>UB: Card moves to Done and highlights for 2 s
```

### 15.9 Connection status indicator

| Socket state                            | Topbar display            | Tooltip                                            |
| --------------------------------------- | ------------------------- | -------------------------------------------------- |
| Connected                               | Green dot, "Live"         | "Changes from your team appear at once."           |
| Connecting or Reconnecting (under 10 s) | No change                 | None                                               |
| Reconnecting (10 s or more)             | Amber dot, "Reconnecting" | "Live updates paused. We are trying to reconnect." |
| Disconnected after retries, or offline  | Grey dot, "Offline"       | "Live updates are off. Your changes still save."   |

The 10 second delay prevents the indicator from flashing during short drops.

### 15.10 Edge cases

| ID    | Case                                                   | Required behavior                                                                                                                                   |
| ----- | ------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| RT-13 | The same event arrives twice                           | Keep the last 200 `eventId` values. Ignore duplicates.                                                                                              |
| RT-14 | An event arrives for a task that is not in the cache   | `task:updated`: add it to the board if it is in the 100-task window. If not, ignore it.                                                             |
| RT-15 | An event is older than the cached data                 | Compare `task.updatedAt`. Ignore the event if it is older.                                                                                          |
| RT-16 | The access token expires while the socket is connected | The connection stays open. The server checks the token only at handshake. The next reconnect uses the new cookie.                                   |
| RT-17 | The user opens the same project in two tabs            | Each tab has its own socket. Each tab gets events from the other tab, because `X-Socket-Id` skips only the sender socket. This is correct behavior. |
| RT-18 | The tab is hidden for a long time                      | Socket.IO keeps the connection or reconnects. `refetchOnWindowFocus` covers the rest.                                                               |

---

## 16. Forms and validation

### 16.1 Rules

1. Every form uses React Hook Form with a Zod resolver.
2. Client schemas must use the same limits as the backend validators. The table below is the reference.
3. The app validates on blur first, then on change after the first error.
4. The submit button shows a spinner and is disabled while the request runs. It is not disabled for client validation errors. Submit shows the errors.
5. Server errors map to fields with `applyServerErrors` (13.3).
6. Trim text fields before submit.

### 16.2 Field rules (from the backend validators)

| Form                             | Field           | Rule                                                              |
| -------------------------------- | --------------- | ----------------------------------------------------------------- |
| Register                         | email           | valid email, trimmed                                              |
| Register                         | username        | min 3, trimmed, lowercase                                         |
| Register, reset, change password | password fields | min 6                                                             |
| Login                            | identifier      | required. With `@`: a valid email. Without `@`: min 3, lowercase. |
| Login                            | password        | min 6                                                             |
| Forgot password                  | email           | valid email                                                       |
| Project                          | name            | min 3, max 100, trimmed                                           |
| Project                          | description     | optional, max 1000. Create returns 422 with a field error; `PATCH` returns 400 with a string error (the model checks it, BE-10) |
| Member                           | email           | valid email                                                       |
| Member                           | role            | `admin` or `member`                                               |
| Task                             | title           | min 1, max 250, trimmed                                           |
| Task                             | status          | one of the 4 statuses                                             |
| Task                             | assignedTo      | a member's user id, or null                                       |
| Task                             | description     | max 5000                                                          |
| Subtask                          | title           | min 1, max 250, trimmed                                           |
| Note                             | title           | min 1, max 250, trimmed                                           |
| Note                             | content         | min 1, max 5000, trimmed                                          |

All request bodies are strict: the API returns 422 for unknown fields. Send only the fields in section 13.4.

---

## 17. Errors, UI states, and copy

### 17.1 Status code handling

| Status                        | Where      | UI behavior                                                                        |
| ----------------------------- | ---------- | ---------------------------------------------------------------------------------- |
| 0 (network)                   | Query      | Error state with "Retry". The toast is not used.                                   |
| 0 (network)                   | Mutation   | Toast "The server did not respond. Try again." Revert optimistic changes.          |
| 400                           | Form       | Form or field error with the API message                                           |
| 401                           | Any        | API client refresh flow (8.4). Not visible to the user if the refresh works.       |
| 403 with `EMAIL_NOT_VERIFIED` | Login      | Go to `/verify-email` (FR-AUTH-10). Anywhere else: the defensive rule in 8.6.      |
| 403                           | Page query | Forbidden state. On a project route, the not found state instead (12.1 rule 5).    |
| 403                           | Mutation   | Toast "You do not have permission to do this." Invalidate role data (12.1 rule 4). |
| 404                           | Page query | Not found state                                                                    |
| 404                           | Mutation   | Toast with the API message. Invalidate the related list.                           |
| 409                           | Form       | Field error with the copy from the screen spec                                     |
| 422                           | Form       | Field errors from `errors[]`                                                       |
| 429                           | Any        | Toast "Too many requests. Wait one minute and try again."                          |
| 5xx                           | Query      | Error state with "Retry". Sentry records it.                                       |
| 5xx                           | Mutation   | Toast "Something went wrong. Try again." Revert.                                   |

### 17.2 Shared state components

| Component        | Content                                                                                    |
| ---------------- | ------------------------------------------------------------------------------------------ |
| `Skeleton`       | Gray blocks in the shape of the content. Show them only if loading takes more than 200 ms. |
| `EmptyState`     | Icon, title, one sentence, optional action button                                          |
| `ErrorState`     | Title "The data did not load.", the API message, a "Retry" button                          |
| `ForbiddenState` | Title "You do not have access to this page.", "Go to projects"                             |
| `NotFoundState`  | Title from the screen spec, "Go to projects"                                               |
| `ConfirmDialog`  | Title, consequence sentence, "Cancel" and a red action button. Focus starts on "Cancel".   |

### 17.3 Copy rules

1. Use sentence case.
2. Use active voice. Say what happened, then what to do.
3. Use "you" for the user. Use "we" for the system.
4. Do not use "please", "oops", or exclamation marks.
5. Buttons use a verb: "Create task", not "OK".
6. Write an ellipsis as one character: "Saving…", not "Saving...".

### 17.4 Toast rules

- Success toasts close after 3 seconds.
- Error toasts close after 6 seconds.
- Toasts with "Undo" stay for 5 seconds.
- Do not show a success toast for frequent small actions (drag, checkbox, status change). The UI change is the confirmation.

### 17.5 Visual design

`docs/design-system.md` defines how the app looks and moves: color tokens (OKLCH, light and dark), type, icons, layout and density, shape and elevation, motion, interaction states, components and the signature moments (the board, a teammate's change arriving). In 1.5.0 the "Trailhead" system was replaced by "Braun Instrument" (D-23); `DESIGN.md` at the root is its short summary. It is the single source of truth for visual design, the way this document is for behavior and copy (D-14).

1. Components use the design system tokens only.
2. `pnpm check:contrast` verifies the WCAG 2.2 AA pairs of both themes in CI (NFR-06).
3. Every UI change ends with the design QA checklist (design system section 15).

---

## 18. Non-functional requirements

### 18.1 Performance and Core Web Vitals

Performance is a product feature of this project. The app must show good Core Web Vitals, and the README must prove them with numbers. Every optimization must have a "before" and an "after" measurement.

#### 18.1.1 Metrics and targets

Google measures Core Web Vitals at the 75th percentile (p75) of page loads, for mobile and desktop separately.

| Metric                          | What it measures                                                                                                       | "Good" threshold | Target in this app                                                  |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ---------------- | ------------------------------------------------------------------- |
| LCP (Largest Contentful Paint)  | Load speed: when the largest visible element renders                                                                   | ≤ 2.5 s          | ≤ 2.0 s on `/login`, ≤ 2.5 s on app routes                          |
| INP (Interaction to Next Paint) | Responsiveness: the delay from a click, tap, or key press to the next frame, for the slowest interactions of the visit | ≤ 200 ms         | ≤ 200 ms. Drag, search, and drawer open are the risky interactions. |
| CLS (Cumulative Layout Shift)   | Visual stability: how much the content moves without user input                                                        | ≤ 0.1            | ≤ 0.05                                                              |
| TTFB (diagnostic)               | Time to the first byte of the HTML                                                                                     | ≤ 0.8 s          | ≤ 0.5 s (static HTML from the Vercel CDN)                           |
| FCP (diagnostic)                | First text or image on screen                                                                                          | ≤ 1.8 s          | ≤ 1.5 s                                                             |
| TBT (lab only)                  | Main-thread blocking time during load. The lab proxy for INP.                                                          | ≤ 200 ms         | ≤ 200 ms                                                            |

INP replaced FID as a Core Web Vital in March 2024. Lighthouse in navigation mode cannot measure INP, because there is no user input. It reports TBT instead.

#### 18.1.2 Field data and lab data

| Type                    | Source                    | Tool in this app                                                                                     | Use                                             |
| ----------------------- | ------------------------- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------- |
| Field (real users, RUM) | Real visits in production | Vercel Speed Insights (`<SpeedInsights />` in the root layout)                                       | p75 for each route. INP is only available here. |
| Lab (synthetic)         | A controlled test run     | Lighthouse in Chrome DevTools (mobile profile, 3 runs, median), run by hand                          | Case study numbers and spot checks              |
| Local study             | Your own browser          | Chrome DevTools Performance panel (live metrics, interaction tracks), `web-vitals` attribution build | Find the cause of a slow metric                 |

**Known limit.** A portfolio app gets little traffic. Field data can be too small to be useful. The lab data is then the main proof, and the field data is extra proof. Use the app yourself on a phone and a laptop to add real field data.

#### 18.1.3 Measurement requirements

| ID      | Requirement                                                                                                                                                                                                                            | Priority |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| PERF-01 | Add Vercel Speed Insights to the root layout. Group the data by route pattern (for example `/projects/[projectId]/board`), not by the real URL.                                                                                        | P0       |
| PERF-02 | `lib/web-vitals.tsx` uses `useReportWebVitals`. In development, it logs each metric with its value and rating to the console.                                                                                                          | P0       |
| PERF-03 | In development, a debug mode (`?vitals=debug`) loads the `web-vitals/attribution` build. It logs the LCP element, the INP target element and its phases (input delay, processing time, presentation delay), and the CLS shift sources. | P1       |
| PERF-04 | Removed in 1.5.0 (D-21): no Lighthouse CI. Was: Lighthouse CI runs on every PR, with the mobile profile, 3 runs for each URL, and the median result. URLs: `/login`, `/projects`, `/projects/<seed id>/board`. A `puppeteerScript` logs in with the seed E2E user for the app routes.  | P1       |
| PERF-05 | Removed in 1.5.0 (D-21). Was: Lighthouse CI uploads the reports to temporary public storage and posts the links on the PR.                                                                                                                                           | P1       |
| PERF-06 | `@next/bundle-analyzer` runs on `main` and stores the report as a CI artifact.                                                                                                                                                         | P1       |
| PERF-07 | Removed in 1.5.0 (D-21). Was: INP benchmark: a Playwright test sets 4x CPU throttling, types in the board search and opens the drawer, and records INP with `web-vitals` `onINP({ reportAllChanges: true })`.                 | P2       |

#### 18.1.4 Budgets

These are starting values (my estimate). After the first production build, set each value to the measured result plus a small margin. After that, only make the budgets stricter.

| Route                         | First-load JS (gzip) | Lab LCP | Lab TBT  | Lab CLS | Lighthouse performance score |
| ----------------------------- | -------------------- | ------- | -------- | ------- | ---------------------------- |
| `/login`                      | ≤ 130 KB             | ≤ 2.0 s | ≤ 100 ms | ≤ 0.05  | ≥ 95                         |
| `/projects`                   | ≤ 180 KB             | ≤ 2.5 s | ≤ 200 ms | ≤ 0.05  | ≥ 90                         |
| `/projects/[projectId]/board` | ≤ 230 KB             | ≤ 2.5 s | ≤ 200 ms | ≤ 0.05  | ≥ 90                         |

Check these values by hand with Lighthouse in Chrome DevTools before each P1 milestone and for the case study. There is no automated gate (D-21).

#### 18.1.5 LCP rules

| ID      | Rule                                                                                                                                                                                                                                       | Priority |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| PERF-10 | The `(auth)` pages must be static (prerendered at build). The HTML must contain the form, so the LCP element renders before JavaScript runs.                                                                                               | P0       |
| PERF-11 | Load fonts with `next/font` (self-hosted, `display: swap`, Latin subset). Use one font family with 2 weights or fewer.                                                                                                                     | P0       |
| PERF-12 | The `AuthGate` must not block data requests. It renders the app shell with page skeletons at once. The page queries start at the same time as `GET /users/me`. If `/me` fails, the gate redirects (8.5). This removes a request waterfall. | P0       |
| PERF-13 | No request waterfalls on a page. The board starts the project, tasks, and members queries in parallel.                                                                                                                                     | P0       |
| PERF-14 | Add `<link rel="preconnect" href="<API origin>" crossorigin="use-credentials">` in the root layout. Credentialed requests use a separate connection, so the `crossorigin` value must match.                                                | P0       |
| PERF-15 | The API (Render) and the database (Atlas) must be in the same region. Choose a region near the target users. US East is a good middle point for US and EU users (my read).                                                                 | P0       |
| PERF-16 | The API list endpoints must respond in ≤ 300 ms at p75, measured in the API logs. The task indexes in the backend support this.                                                                                                            | P1       |
| PERF-17 | Hovering over or focusing a project link must prefetch the board queries (`queryClient.prefetchQuery`). `next/link` prefetches the route code.                                                                                             | P1       |
| PERF-18 | Avatars use `next/image` with a fixed width and height. Users without an image get initials, not an image request.                                                                                                                         | P0       |

#### 18.1.6 INP rules

| ID      | Rule                                                                                                                                                                             | Priority |
| ------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| PERF-20 | Wrap `TaskCard` in `React.memo` and keep its props stable. A change to one task must re-render only that card and its column. Check this with the React DevTools Profiler.       | P0       |
| PERF-21 | Each column subscribes to its own tasks with a `select` function on the board query. A socket event for one column must not re-render the other columns.                         | P1       |
| PERF-22 | The board search input updates at once. The filtering uses `useDeferredValue`, so typing never waits for the board to re-render.                                                 | P0       |
| PERF-23 | Load the task drawer with `next/dynamic`. Preload its code on `pointerenter` and `focus` of a card, so the first open is fast.                                                   | P1       |
| PERF-24 | An event handler must not run synchronous work longer than 50 ms. Run non-urgent work (toasts, Sentry breadcrumbs, highlight timers) after the next paint.                       | P0       |
| PERF-25 | The drag uses the dnd-kit `DragOverlay`. The original card does not move in the DOM during the drag. Drag must stay at 60 fps with 100 cards on a mid-range laptop.              | P0       |
| PERF-26 | Experiment: turn on the React Compiler. Measure render counts and INP before and after. Keep it only if the numbers improve. Check its current status in the Next.js docs first. | P2       |

#### 18.1.7 CLS rules

| ID      | Rule                                                                                                                                                                                                                                                                     | Priority |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------- |
| PERF-30 | Skeletons must have the same size as the final content: card height, column width, table row height.                                                                                                                                                                     | P0       |
| PERF-31 | Elements that update later get a fixed size: the connection status indicator (fixed width), the column counts (`tabular-nums` and a minimum width), and the "Saving…" text.                                                                                              | P0       |
| PERF-32 | Keep the `next/font` fallback adjustment on (the default), so the font swap does not move text.                                                                                                                                                                          | P0       |
| PERF-33 | Toasts, dialogs, and the drawer are overlays. They must not push page content.                                                                                                                                                                                           | P0       |
| PERF-34 | The board notice for more than 100 tasks (FR-BOARD-09) renders in the same render as the board data. Do not insert content above content that is already on the screen.                                                                                                  | P0       |
| PERF-35 | Remote board changes that move cards animate with FLIP: measure the cards before the cache write, apply the inverse transform before the next paint, then animate `transform`. A remote move must not add layout shift. With reduced motion, the change applies at once. | P1       |

#### 18.1.8 JavaScript and network rules

| ID      | Rule                                                                                                                                                       | Priority |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| PERF-40 | `socket.io-client` and `dnd-kit` must not be in the `(auth)` route bundles. Load the realtime module with a dynamic `import()` after the user is verified. | P0       |
| PERF-41 | Sentry: errors and tracing only. Do not turn on Session Replay. It adds a large bundle.                                                                    | P0       |
| PERF-42 | Import icons one by one from `lucide-react`. Use `Intl` for dates. Do not add a date library.                                                              | P0       |
| PERF-43 | The API must compress JSON responses (gzip or Brotli) (BE-24).                                                                                             | P1       |
| PERF-44 | Authenticated API data must not use the HTTP cache (`Cache-Control: no-store` from the API). TanStack Query is the only cache.                             | P1       |

#### 18.1.9 Performance case study (P1)

The README must contain a "Performance" section with:

1. A table: route, LCP, INP, CLS, and Lighthouse score. Show lab values and field p75 values with the date of measurement.
2. Three optimizations, each with "before", "change", "after", and a link to the PR:
   - **Waterfall removal (LCP):** a blocking `AuthGate` compared with the parallel version (PERF-12).
   - **Board responsiveness (INP):** search and drag with 100 cards and 4x CPU throttling, before and after PERF-20 to PERF-22.
   - **Lazy drawer with preload (INP and JS size):** the first drawer open, before and after PERF-23.
3. Screenshots of a Lighthouse report and of the Speed Insights dashboard.

To get a "before" value, build the simple version first, measure it, then optimize. These three studies are also good interview stories.

### 18.2 Accessibility

| ID     | Requirement                                                                                                                                                      |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-06 | WCAG 2.2 AA color contrast in light and dark themes.                                                                                                             |
| NFR-07 | Every action works with the keyboard alone, including the board (FR-BOARD-10, FR-BOARD-11).                                                                      |
| NFR-08 | Dialogs and the drawer trap focus. Focus returns to the trigger on close.                                                                                        |
| NFR-09 | Every form field has a visible label. Errors connect with `aria-describedby`.                                                                                    |
| NFR-10 | Remote changes to the board are announced in an `aria-live="polite"` region, for example "rafi moved Fix login to Done". Maximum 1 announcement every 2 seconds. |
| NFR-11 | The app respects `prefers-reduced-motion`. The card highlight and drag animations turn off.                                                                      |

### 18.3 Responsive design

| Width             | Layout                                                                                        |
| ----------------- | --------------------------------------------------------------------------------------------- |
| Under 768 px      | Sidebar as a sheet. Board with status tabs. Drawer at full width. Tables become stacked rows. |
| 768 to 1023 px    | Sidebar collapsed to icons. Board scrolls horizontally.                                       |
| 1024 px and wider | Full layout (10.1).                                                                           |

### 18.4 Browser support

The last 2 versions of Chrome, Edge, Firefox, and Safari, desktop and mobile.

### 18.5 Security

| ID     | Requirement                                                                                                                                                                                                                                                |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| NFR-12 | No tokens in JavaScript-readable storage (8.1).                                                                                                                                                                                                            |
| NFR-13 | No `dangerouslySetInnerHTML`. All user text renders as text.                                                                                                                                                                                               |
| NFR-14 | Security headers on the web host: `Content-Security-Policy` (allow `self`, the API origin for `connect-src` including `wss:`, and Sentry), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`. |
| NFR-15 | The redirect param accepts only safe relative paths (FR-AUTH-05).                                                                                                                                                                                          |
| NFR-16 | Sentry must not record request bodies, cookies, or the password fields.                                                                                                                                                                                    |
| NFR-17 | Env vars on the client contain only public values. Secrets stay in CI and on the server.                                                                                                                                                                   |

**Known risk.** With `SameSite=Lax`, a page on a sibling subdomain of the same domain can send requests with the cookies. Accept this risk for v1, because you control all subdomains. A CSRF token is a P2 item.

### 18.6 Observability

| ID     | Requirement                                                                                                                                            |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| NFR-18 | Sentry for browser errors, with source maps uploaded in CI. Tag each event with the release (git SHA) and environment.                                 |
| NFR-19 | The API client adds an `X-Request-Id` header (UUID) to each request. Sentry breadcrumbs include it, so you can find the matching API log line (BE-15). |
| NFR-20 | Sentry sample rate for performance traces: 10% in production.                                                                                          |

---

## 19. Testing strategy

Owner decision 2026-12-09 (D-21): unit tests only, and only where a bug is likely and costly. No component, MSW, E2E, smoke, visual or Lighthouse tests.

| Level | Tool   | What to test                                                                                                                                                                | Priority |
| ----- | ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| Unit  | Vitest | `can()` matrix, API client (refresh single-flight, error mapping, `EMAIL_NOT_VERIFIED` handling), envelope unwrap, redirect param check, cache helpers, event dedupe | P0       |

**Manual check scenarios.** Each change checks its flows by hand in the browser against the local Docker API (seed users from `pnpm seed:docker`, mail in Mailpit at `http://localhost:8025`). The IDs stay as names for these checks:

| ID     | Flow                                                                                                                                                                                                                                     |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E2E-01 | Register, see "Check your inbox". Log in before verifying and get sent back to "Check your inbox". Read the link in Mailpit, open it, see "Your email is verified.", log in, reach `/projects`. Create a project, see the empty board. |
| E2E-07 | An unverified user cannot log in and lands on `/verify-email`.                                                                                                                                                                           |
| E2E-02 | Create a task with quick add, drag it to Done, reload, the task is still in Done.                                                                                                                                                        |
| E2E-03 | Owner adds a member. The member logs in and sees the project.                                                                                                                                                                            |
| E2E-04 | **Real-time:** two browsers (owner and member) open the same board. The owner moves a task. The member sees it in Done in under 2 s, with no reload.                                                                                     |
| E2E-05 | A member does not see "Delete task".                                                                                                                                                                                                     |
| E2E-06 | The session ends (clear cookies). The next action goes to `/login?redirect=...`. After login, the user returns to the same page.                                                                                                         |

E2E-04 is the main portfolio proof for real-time updates. Record a short screen video of it by hand for the README and the landing page.

---

## 20. CI/CD and environments

### 20.1 Environments

| Environment | Web URL                       | API URL                           | Deploy trigger                  | Login works |
| ----------- | ----------------------------- | --------------------------------- | ------------------------------- | ----------- |
| Local       | `http://localhost:3000`       | `http://localhost:8000`           | `pnpm dev`                      | Yes         |
| Preview     | `https://<hash>.vercel.app`   | Production API                    | Every PR                        | No (8.2)    |
| Production  | `https://camp.mhrafi.dev` | `https://api.camp.mhrafi.dev` | Merge to `main` after CI passes | Yes         |

### 20.2 Environment variables

| Name                                                 | Example                                               | Where               |
| ---------------------------------------------------- | ----------------------------------------------------- | ------------------- |
| `NEXT_PUBLIC_API_URL`                                | `https://api.camp.mhrafi.dev`                     | Client              |
| `NEXT_PUBLIC_SOCKET_URL`                             | `https://api.camp.mhrafi.dev`                     | Client              |
| `NEXT_PUBLIC_APP_ENV`                                | `local`, `preview`, `production`                      | Client              |
| `NEXT_PUBLIC_SENTRY_DSN`                             | Sentry DSN                                            | Client              |
| `NEXT_PUBLIC_DEMO_USERNAME`                          | `alice` (a seed user, P1)                             | Client              |
| `NEXT_PUBLIC_DEMO_PASSWORD`                          | public demo password (P1)                             | Client              |
| `SENTRY_AUTH_TOKEN`                                  | secret                                                | CI only             |
| `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID` | secret                                                | CI only             |
| `API_SPEC_URL`                                       | `https://api.camp.mhrafi.dev/api/v1/openapi.json` | Scripts and CI only |

- `lib/env.ts` must parse the client variables with Zod at start. If a variable is missing, the build must fail.
- The repo must contain `.env.example` with every variable and no secret values.
- The demo password is public on purpose. The demo account holds only seed data from `pnpm seed` in the backend (BE-12). The nightly reset is cut from backend v1.0.0, so a reviewer can change the demo data until the next manual seed. Record this in the README.
- The backend seed creates the verified users `alice`, `bob`, and `carol`, and the unverified user `dave`, all with `@seed.test` emails and one shared password. Manual checks use `alice` and `bob` for the two-user real-time check, and `dave` for the unverified login.

### 20.3 Pipeline

```mermaid
flowchart TD
  PR["Pull request opened or updated"] --> CI["CI: install, lint, typecheck, unit tests, build"]
  CI -->|"fail"| BL["PR blocked"]
  PR --> DR["Contract drift check (P1)"]
  DR -->|"fail"| BL
  CI -->|"pass"| PV["Deploy preview (vercel deploy --prebuilt)"]
  PV --> CM["Comment the preview URL on the PR"]
  CM --> MG["Review, then squash merge to main"]
  MG --> MCI["CI on main: same checks"]
  MCI -->|"pass"| PROD["Deploy production (vercel deploy --prebuilt --prod)"]
  PROD --> SR["Create Sentry release, upload source maps"]
  SR --> DONE["Release done"]
```

**Rule.** GitHub Actions controls the deploy. Turn off automatic deploys from the Vercel Git integration. Reason: production must deploy only after CI passes.

### 20.4 Workflow outline

`.github/workflows/ci.yml`

```yaml
name: CI
on:
  pull_request:
  push:
    branches: [main]

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: pnpm/action-setup@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22, cache: pnpm }
      - run: pnpm install --frozen-lockfile
      - run: pnpm lint
      - run: pnpm typecheck
      - run: pnpm test --run
      - run: pnpm build

  contract-drift: # P1, also runs on a daily schedule
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: curl -fsSL "$API_SPEC_URL" -o /tmp/openapi.json
      - run: diff -q /tmp/openapi.json openapi/openapi.json || (echo "The API contract changed. Run pnpm api:pull and pnpm api:generate." && exit 1)

  deploy-preview:
    if: github.event_name == 'pull_request'
    needs: [check]
    # vercel pull --environment=preview, vercel build, vercel deploy --prebuilt
    # post the URL as a PR comment

  deploy-production:
    if: github.ref == 'refs/heads/main'
    needs: [check]
    environment: production
    # vercel pull --environment=production, vercel build --prod,
    # vercel deploy --prebuilt --prod, sentry-cli releases + sourcemaps
```

### 20.5 Repository rules

| Rule            | Value                                                                    |
| --------------- | ------------------------------------------------------------------------ |
| Default branch  | `main`, protected                                                        |
| Merge method    | Squash merge only                                                        |
| Required checks | `check` (P0), `contract-drift` (P1)                                      |
| Commit style    | Conventional commits (`feat:`, `fix:`, `chore:`), same as the backend    |
| Branch names    | `feat/<topic>`, `fix/<topic>`                                            |
| PR size         | One feature for each PR. Each PR description lists the FR IDs it covers. |

### 20.6 Optional staging (P2)

Add a `staging` branch, with its own API at `api.staging.camp.mhrafi.dev`, and the web app at `staging.camp.mhrafi.dev`. Login then works before production. Cost: one more API instance and one more database.

### 20.7 Rollback

1. Run `vercel rollback` or use "Promote" on an earlier deploy in the Vercel dashboard.
2. Open a revert PR, so that `main` matches production again.
3. Write one line in the README "Incidents" section: date, cause, fix.

### 20.8 Cost (my read, verify the current prices)

| Item                  | Plan                                                                                     | Approximate cost |
| --------------------- | ---------------------------------------------------------------------------------------- | ---------------- |
| Domain                | `mhrafi.dev` (already owned). Subdomains cost nothing.                               | 0 USD extra      |
| Vercel Speed Insights | Hobby includes a small free quota of data points. Enough for a portfolio.                | 0 USD            |
| GHCR                  | Free for public images                                                                   | 0 USD            |
| Vercel                | Hobby (free) is enough for a portfolio. Pro is 20 USD a month if you need team features. | 0 USD            |
| Sentry                | Developer (free)                                                                         | 0 USD            |
| GitHub Actions        | Free minutes for public repos                                                            | 0 USD            |

---

## 21. Backend dependencies

The frontend needs these backend changes. "Status" is the state at backend PR #14 (commit `8883c25`), checked against the code, not only `backlog.md`. The "Blocks" column lists the requirements that fail without the change.

| ID    | Change                                                                                                                                                                                           | Status                                                                                             | Blocks                 | Priority | Interim frontend behavior                                                                    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------- | ---------------------- | -------- | -------------------------------------------------------------------------------------------- |
| BE-01 | Cookie options: `sameSite: "lax"`, `secure` only in production, `path: "/"`. Same options on `clearCookie`.                                                                                      | Done                                                                                               | All auth               | P0       |                                                                                              |
| BE-02 | Project list and detail for every membership, with `myRole`.                                                                                                                                     | Done                                                                                               | UC-02, 11.6, 12.1      | P0       |                                                                                              |
| BE-03 | `memberCount` in the project list.                                                                                                                                                               | Done                                                                                               | 11.6 card              | P1       |                                                                                              |
| BE-04 | Populated user in the member list.                                                                                                                                                               | Done                                                                                               | 11.12, assignee select | P0       |                                                                                              |
| BE-05 | Populated `assignedTo` and `createdBy` in task responses.                                                                                                                                        | Done                                                                                               | Cards, drawer          | P0       |                                                                                              |
| BE-06 | `subtaskCount` in the task list and detail. Detail also holds `subtasks`.                                                                                                                        | Done                                                                                               | Card progress, drawer  | P1       |                                                                                              |
| BE-07 | Pagination, filters, and sort on the task list. Pagination on projects and notes.                                                                                                                | Done. Shape: `{ <items>, pagination }` (7.4), not `{ items, page, limit, total }`.                 | 11.8, 11.9, 11.17      | P0       |                                                                                              |
| BE-08 | The verification email link must point to `${FRONTEND_URL}/verify-email/:token`.                                                                                                                 | Done. | 11.5, 8.6              | P0       |  |
| BE-09 | `forgot-password` returns 200 for unknown emails.                                                                                                                                                | Done                                                                                               | Security               | P1       |                                                                                              |
| BE-10 | Max length 1000 on the project description.                                                                                                                                                      | Done: create checks it in the validator (422), `PATCH` in the model (400, string error). | 11.7, 11.13            | P1       | The UI checks 1000 on both forms. |
| BE-11 | Login returns 401 with one message for an unknown user and a wrong password.                                                                                                                     | Done                                                                                               | Security               | P1       |                                                                                              |
| BE-12 | Seed a demo user and a demo project.                                                                                                                                                             | Done (`pnpm seed`). Nightly reset cut.                                                             | FR-AUTH-11             | P1       |                                                                                              |
| BE-13 | `PATCH /projects/:id` returns `{ project }`.                                                                                                                                                     | Done                                                                                               | Adapter                | P1       |                                                                                              |
| BE-14 | Delete project deletes related data. Remove member unassigns their tasks.                                                                                                                        | Done                                                                                               | Data correctness       | P1       |                                                                                              |
| BE-15 | CORS `allowedHeaders` must include `X-Socket-Id` and `X-Request-Id`. Log `X-Request-Id`.                                                                                                         | Done: `X-Request-Id` and `X-Socket-Id` allowed, `X-Request-Id` and `Retry-After` exposed. | RT-08, NFR-19          | P0       | Do not send `X-Socket-Id` until BE-18 (no socket). |
| BE-16 | `assignedTo` must be a member of the project.                                                                                                                                                    | Done (400)                                                                                         | Data correctness       | P1       |                                                                                              |
| BE-17 | Task update accepts `assignedTo: null`.                                                                                                                                                          | Done                                                                                               | FR-TASK-03             | P0       |                                                                                              |
| BE-18 | Socket.IO server that follows section 15.                                                                                                                                                        | **Open.** Built after frontend M3 (15.1).                                                          | Section 15, M4         | P0       | No real-time. Refetch on focus and reconnect. Hide the connection indicator.                 |
| BE-19 | Login and `/me` never return reset or verification tokens.                                                                                                                                       | Done                                                                                               | Security               | P1       |                                                                                              |
| BE-20 | Machine-readable `code` on every error response.                                                                                                                                                 | Done                                                                                               | 8.6, 17.1              | P0       |                                                                                              |
| BE-21 | `requireVerifiedEmail` middleware on every route.                                                                                                                                                | Replaced: unverified users cannot log in, so they never have a session (D-16).                     |                        |          |                                                                                              |
| BE-22 | Backend CI pushes the Docker image to GHCR. Seed script and Mailpit SMTP for E2E.                                                                                                                | Done: Docker, compose, CI with GHCR, seed. | 19, 20.4 E2E           | P1       |  |
| BE-23 | OpenAPI spec from Zod, with response schemas, `operationId`s, error schema, event schemas, and a docs UI.                                                                                        | Done, except event schemas (with BE-18). Docs UI at `/api/v1/docs`. | 13.5, 7.4              | P0       |  |
| BE-24 | `compression` middleware. `Cache-Control: no-store` on authenticated responses.                                                                                                                  | Done. | PERF-43, PERF-44       | P1       |  |
| BE-25 | Make `POST /users/resend-email-verification` public. Body `{ email }`. Always return 200 with one message (no account enumeration). Keep the 60-second limit on the client and add a rate limit. | Done. Rate limited. | 11.15 resend, UC-08    | P0       |  |
| BE-26 | A non-member gets 404 (not 403) from project routes. Decision in `backlog.md` section 4.                                                                                                         | Done at backend commit `343cc9e`. A role failure is still 403.                                     | 12.1 rule 5            | P2       | Keep treating 403 and 404 the same on project routes (defensive).                           |
| BE-27 | `TaskDetail.subtasks[].createdBy` must use the same shape as `Subtask.createdBy` (populated `UserRef`).                                                                                          | Open. New in 1.4.0.                                                                                | 7.4 rule 3             | P2       | The UI does not read the field.                                                              |
| BE-28 | Rate limits on login, register, forgot-password, and resend (429 `RATE_LIMITED`).                                                                                                                | Done. | 11.1 429 row           | P1       |  |
| BE-29 | Access token lifetime of 15 minutes in production.                                                                                                                                               | Open: waits for the frontend refresh flow (backlog M4).                                            | Security               | P1       | None needed. The refresh flow (8.4) works with any lifetime.                                 |

---

## 22. Delivery plan

An AI coding agent builds the frontend from this document. The owner reviews each PR.

### 22.1 Milestones

| Milestone             | Content                                                                                                                                                                                                                                                            | Depends on                                       |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------ |
| M0 Setup              | Repo, Next.js, Tailwind, design system tokens and contrast check, shadcn/ui, brand identity (logomark, icons, link preview), ESLint, Prettier, `env.ts`, hey-api codegen, API client, query client, CI `check` job, Vercel project, domain, Sentry, Speed Insights | BE-23 (done enough)                              |
| M1 Auth               | Login, register, check your inbox, verify email, logout, guard, refresh flow, app shell                                                                                                                                                                            | M0, BE-01, BE-08, BE-20 (BE-25 for resend)       |
| M2 Projects and board | Project list, create dialog, board, drag, quick add, filters, task drawer                                                                                                                                                                                          | M1, BE-02, BE-04, BE-05, BE-07, BE-17 (all done) |
| M3 Members            | List, add                                                                                                                                                                                                                                                          | M2                                               |
| M4 Real-time          | Socket module, rooms, task events, status indicator                                                                                                                                                                                                                | M3, BE-18                                        |
| **P0 done**           | **First public deploy**                                                                                                                                                                                                                                            | M4                                               |
| M5 P1 features        | Dark and system theme (first, D-15), subtasks, list view, notes, member role and remove, settings, account, forgot, reset, demo login, landing page (11.18), remaining events                                                                                   | M4                                               |
| M6 Quality            | Contract drift check, preview deploys, mobile layout, performance case study, README with video                                                                                                                                                                    | M5                                               |
| **P1 done**           | **Portfolio complete**                                                                                                                                                                                                                                             | M6                                               |

M0 to M3 need no further backend work. The backend can work on BE-18 while the frontend builds M2 and M3. If BE-18 is late, deploy M0 to M3 first as a preview of P0 and add M4 later.

### 22.2 Order

```mermaid
flowchart LR
  M0 --> M1["M1 Auth"]
  M1 --> M2["M2 Projects and board"]
  M2 --> M3["M3 Members"]
  M3 --> M4["M4 Real-time"]
  BE18["BE-18 Socket server"] --> M4
  M4 --> P0(["P0 deploy"])
  P0 --> M5["M5 P1 features"]
  M5 --> M6["M6 Quality"]
  M6 --> P1(["Portfolio complete"])
```

### 22.3 Definition of done (each feature)

1. The FR IDs in the PR work as written.
2. Loading, empty, error, and forbidden states work.
3. The feature works with the keyboard.
4. Lint, typecheck, and tests pass in CI.
5. The feature works on production after the merge.

### 22.4 Rules for the AI agent that builds the frontend

1. Read this whole document before the first change. Read it again at the start of each milestone.
2. Build one milestone at a time, in the order of section 22.2. Open one PR for each milestone or smaller.
3. Each PR description lists the FR, RT, and NFR IDs that it implements, and the IDs that it skips, with the reason.
4. Do not invent endpoints, fields, or events. Use only section 13 and section 15. If the contract is missing something, stop and report it as a new `BE-` item. Do not work around it in the UI.
5. Before M1 and M4, check that the `BE-` items in the "Depends on" column exist in the API. If an item is missing, use the "Interim frontend behavior" from section 21, or stop if the interim is "Required".
6. Do not add libraries that section 6 does not list. If a library is necessary, propose it in the PR description with the reason.
7. Use the UI text from this document word for word. If a text is missing, write it with the rules in section 17.3.
8. Do not change this document in a feature PR, except to tick a status or fix a clear error. Contract changes need a separate PR that updates this document first.
9. Every PR must pass the definition of done (22.3).
10. Follow `docs/design-system.md` for every visual decision. Use its tokens only. Run its design QA checklist (section 15) before you mark a UI change done.
11. Before a milestone, run `pnpm api:pull` and `pnpm api:generate`. If the generated types differ from section 7.4 or 13.4, stop and report the difference.

---

## 23. Decisions and open questions

### 23.1 Decision log

| ID   | Decision                                                                                                                                                                 | Reason                                                                                                    | Date       |
| ---- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------- | ---------- |
| D-01 | All API calls run in the browser. No API calls from the web server.                                                                                                      | The web server cannot read the API cookies. Simple.                                                       | 2026-10-07 |
| D-02 | Web and API share one registrable domain.                                                                                                                                | Third-party cookie blocking                                                                               | 2026-10-07 |
| D-03 | The board loads the 100 most recently updated tasks in one query. The list view paginates.                                                                               | Simple cache updates for socket events. Enough for a portfolio demo.                                      | 2026-10-07 |
| D-04 | GitHub Actions controls deploys. The Vercel Git auto-deploy is off.                                                                                                      | Production deploys only after CI passes.                                                                  | 2026-10-07 |
| D-05 | The permission matrix follows the backend code: members can create and edit tasks. This replaces the `PRD-v1.1.md` matrix.                                               | Owner decision.                                                                                           | 2026-10-07 |
| D-06 | Comments are out of scope for v1.                                                                                                                                        | Low portfolio value for the time cost.                                                                    | 2026-10-07 |
| D-07 | Separate repo for the frontend.                                                                                                                                          | Simple CI and deploys.                                                                                    | 2026-10-07 |
| D-08 | The framework is Next.js with the App Router.                                                                                                                            | Strong skill, job demand, Vercel AI SDK for the AI phase.                                                 | 2026-10-07 |
| D-09 | Domains: web at `camp.mhrafi.dev`, API at `api.camp.mhrafi.dev`. One subdomain pair for each portfolio project.                                                  | Same-site cookies (D-02). No new domain to buy. Links the project to the portfolio.                       | 2026-10-07 |
| D-10 | The owner fixes the backend gaps in section 21.                                                                                                                          | Owner decision.                                                                                           | 2026-10-07 |
| D-11 | A user with an unverified email cannot do anything except verify, resend the email, and log out. The backend enforces it (BE-21). Superseded by D-16.                                        | Owner decision.                                                                                           | 2026-10-07 |
| D-12 | The OpenAPI spec is the contract. The backend makes it from Zod. The frontend makes types and SDK functions with hey-api, without the TanStack Query plugin.             | One source of truth. Works for the Python backend too. Section 13.5.                                      | 2026-10-07 |
| D-13 | Core Web Vitals are a tracked product requirement, with budgets in CI and a case study in the README.                                                                    | Portfolio proof of senior frontend skill. Section 18.1.                                                   | 2026-10-07 |
| D-14 | The visual system ("Braun Instrument" since 1.5.0, D-23) lives in `docs/design-system.md`, separate from this document and from any change. Tokens are OKLCH and their contrast is checked in CI. | One durable design source that survives change archives. Contrast cannot regress unnoticed. Section 17.5. | 2026-10-08 |
| D-15 | Dark mode is built first in M5, not in M6.                                                                                                                               | Each P1 screen is built and checked in both themes once, instead of a retrofit pass at the end.           | 2026-10-08 |
| D-16 | An unverified user cannot log in. Register does not create a session. The verification gate is a logged-out flow (8.6). This replaces the in-app gate of D-11.           | Matches the backend (`backlog.md` section 4). Simpler: no app route needs a verified check.               | 2026-11-04 |
| D-17 | Notes are in scope as a P1 screen (11.17).                                                                                                                               | The backend has the notes endpoints.                                                                      | 2026-11-04 |
| D-18 | Every paginated list uses one frontend shape, `Page<T> = { items, pagination }`. The feature API function renames the array.                                             | One pagination component and one cache helper for projects, tasks, and notes.                             | 2026-11-04 |
| D-19 | The drawer reads subtasks from the task detail. There is no separate subtask query.                                                                                      | `GET /tasks/:taskId` already holds them. One request, one cache entry to update.                          | 2026-11-04 |
| D-20 | Members (M3) come before real-time (M4).                                                                                                                                 | The backend builds the socket server after the frontend core exists (15.1).                               | 2026-11-04 |
| D-21 | Unit tests only, and only for costly logic. No component, MSW, E2E, smoke or Lighthouse CI. Flows are checked by hand against the local Docker API.                        | Owner decision. Broad testing cost too much time for a solo portfolio project.                            | 2026-12-09 |
| D-22 | A public landing page at `/` (11.18), with "Try the demo".                                                                                                               | The app is shown to Upwork clients. They need to understand it before they log in.                        | 2026-12-09 |
| D-23 | The "Trailhead" visual system is replaced. The name "Project Camp" stays; the logo is redrawn. `docs/design-system.md` is rewritten before any further UI change.          | Owner decision: a calm, precise, Apple-like look that does not read as stock shadcn/ui.                   | 2026-12-09 |

### 23.2 Open questions

| ID                                                                      | Question | Owner | Needed by |
| ----------------------------------------------------------------------- | -------- | ----- | --------- |
| No open questions. Add new questions here with the next free ID (Q-06). |

---

## 24. Future scope and how to extend this PRD

### 24.1 Parked features

| Feature               | Needs from the backend                                             | Frontend notes                                               |
| --------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------ |
| Comments and replies  | Comment model with `parentId` (one level)                          | Thread in the drawer. Real-time events `comment:*`.          |
| Note real-time events | `note:created`, `note:updated`, `note:deleted` in the project room | Same handling as tasks (15.7).                               |
| Note search and sort  | `q` and `sort` query params on `GET /notes`                        | Search box and sort select on the notes list.                |
| Attachments           | Upload and authenticated download endpoints                        | Drop zone in the drawer, progress bar, size and type limits. |
| Presence              | `presence:update` events                                           | Avatar stack on the board header.                            |
| AI: generate subtasks | Endpoint with structured output                                    | Button in the drawer. Preview list before save.              |
| AI: project summary   | Streaming endpoint                                                 | Streaming text panel. Reuse the socket or use SSE.           |
| AI: ask project notes | RAG endpoint                                                       | Chat panel with sources.                                     |

### 24.2 Process to add a backend feature

1. Add the endpoints to section 13 with the current and target shapes.
2. Add new types to section 7.4. The backend adds the matching Zod schemas and regenerates the OpenAPI spec. The frontend runs `pnpm api:pull` and `pnpm api:generate` (13.5).
3. Add rows to the permission matrix (12.2) and the action union (12.3).
4. Add query keys (14.2) and mutations (14.3).
5. Add real-time events (15.7), if the feature changes shared data.
6. Write the screen spec in section 11 with FR IDs and states.
7. Add `BE-` items for any backend gaps.
8. Add a row to the change log.

### 24.3 Later: monorepo option

Move to a pnpm workspace with `apps/api` and `apps/web`. The OpenAPI pipeline (13.5) stays the contract, so this move only removes the `api:pull` step. Do this only after P1 is done, and only if the two-repo flow causes real problems.

---

## 25. Change log

| Version | Date       | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ------- | ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1.0.0   | 2026-10-07 | First version. Based on the API at commit `c94a2f8` and the agreed plan: sockets and CI/CD in scope, comments out of scope.                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| 1.1.0   | 2026-10-07 | Decided Next.js (D-08) and the `mhabdullah.com` subdomains (D-09). Kept the member task rights (D-05). Removed time estimates. Added rules for the AI build agent (22.4).                                                                                                                                                                                                                                                                                                                                                                                                                                 |
| 1.2.0   | 2026-10-07 | Email verification gate (D-11, 8.6, 11.15). OpenAPI contract pipeline with hey-api (D-12, 13.5). Error codes (BE-20). Core Web Vitals section with budgets and case study (D-13, 18.1). GHCR image and Mailpit for E2E (BE-22).                                                                                                                                                                                                                                                                                                                                                                           |
| 1.2.1   | 2026-10-13 | Auth: one session per device, refresh token rotation, `POST /users/logout-all`, other sessions end on password change (8.1, 8.4, FR-AUTH-04, 08, 09, 13, 14, 13.4).                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| 1.3.0   | 2026-10-08 | Visual design moved to `docs/design-system.md` (D-14, 17.5). Dark mode moved to M5 (D-15). Brand identity in M0. PERF-35 (remote moves without layout shift). Copy rule for the ellipsis character. Fixed: register flow in 9.2, `X-Frame-Options` header name (NFR-14). Merged with 1.2.1 in 1.4.0.                                                                                                                                                                                                                                                                                                      |
| 1.4.0   | 2026-11-04 | Aligned with the backend at `ef713d7`. Types in 7.4 now match the OpenAPI spec (`assignedTo`, `createdBy` object, avatar object, `TaskListItem`, `TaskDetail`, `Note`, `Pagination`, `Page<T>`). Endpoint table rewritten with `operationId`s and notes endpoints (13.4). Verification gate is now a logged-out flow (D-16, 8.6, 11.2, 11.5, 11.15). Notes screen (D-17, 11.17, 12.2, 14.2). Task list sort control and `assignedTo=unassigned` (11.9). Drawer reads subtasks from the task detail (D-19). Members before real-time (D-20, 22). Section 21 has a status column. New items BE-25 to BE-29. |
| 1.4.1   | 2026-11-13 | Backend re-checked at `343cc9e` (adds tests and logging; the API contract is unchanged). BE-26 is done (non-member gets 404). BE-15 is partial (`X-Request-Id` allowed, `X-Socket-Id` still open). 12.1 rule 5, 13.1 and section 21 updated. |
| 1.4.2   | 2026-11-14 | Domain moved to `mhrafi.dev`: web at `camp.mhrafi.dev`, API at `api.camp.mhrafi.dev` (D-09, 8.2, 20.2). |
| 1.4.3   | 2026-11-14 | `GET /projects/:projectId` returns the role beside the project (`{ project, role }`), as the backend does; the frontend copies it into `Project.myRole` (12.1 rule 2, 13.4). Owner decision: the backend keeps this shape. |
| 1.4.4   | 2026-12-07 | Re-checked against the deployed backend code; the PRD now follows the code where the code works. `Project.createdBy` is a populated `UserSummary`. `Member` has `projectId`, `userId`, `createdAt`, `updatedAt` (no `joinedAt`). The notes list sends `NoteListItem` (no `content`), so the note row has no preview (11.17). BE-08, BE-15, BE-22, BE-23, BE-24, BE-25, BE-28 done; BE-10 done in the model. Backend fixes: refresh with no cookie returns 401 (was 500), reset password ends every session, resend returns one 200 for every email. FR-VER-05 removed. Later the same day: backend references point to PR #14 (`8883c25`); 7.4 explains the `Project` and `ProjectRole` names; 11.12 "Joined" comes from `createdAt`; the `PATCH /projects` row says the response has no `myRole`; 13.5 describes how the backend really serializes, the docs URL, and that CI does not check the spec file. |
| 1.5.0   | 2026-12-09 | Testing reduced to necessary unit tests; no E2E, smoke or Lighthouse CI (D-21; 3, 6.1, 18.1, 19, 20.3 to 20.5, 22.1). Landing page at `/` (D-22, 9.1, 11.18). "Trailhead" replaced by a new visual system (D-23, 17.5). 13.1: the tracing-header flag is on. |
