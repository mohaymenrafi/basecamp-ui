# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Small project teams** (owner, admins, members, with roles per project). They check the board many times a day, move tasks, assign people, tick off subtasks and keep short shared notes. Desktop first; the app must also work in mobile browsers.
- **Reviewers of the portfolio.** Mostly potential clients on Upwork, sometimes recruiters or engineers. They arrive cold, decide in about two minutes whether the work is senior, and try the app through "Try the demo" without signing up.

## Product Purpose

Project Camp is a web client for the Project Camp API: users create projects, add registered people with roles, manage tasks and subtasks on a four-column Kanban board (Backlog, To do, In progress, Done), and keep plain-text project notes. Changes from teammates appear live, without a reload. Success: a team can run a small project in it every day, and a reviewer understands and trusts the product within two minutes.

## Positioning

A complete, production-shaped team tracker built end to end by one developer: a typed OpenAPI contract shared with its own backend, live updates over Socket.IO, measured Core Web Vitals, and a CI/CD pipeline on a custom domain. It is a portfolio piece that is meant to be used, not a static mockup.

## Operating Context

- Behaviour and copy come from `PRD-frontend.md`; visual design from `docs/design-system.md`. Work is planned as OpenSpec changes in `openspec/changes/`, one PR each.
- Next.js App Router, React, TypeScript, Tailwind CSS v4, shadcn/ui (Radix) as behavioural primitives, TanStack Query, dnd-kit, socket.io-client. All API calls run in the browser.
- Production: web at `camp.mhrafi.dev`, API at `api.camp.mhrafi.dev`. Local development runs the backend in Docker with seed data.
- UI text follows ASD-STE100-style English: short sentences, active voice, one word for one meaning.

## Capabilities and Constraints

- Auth: register, verify email (logged-out flow), log in, session refresh, log out, forgot and reset password, change password, demo login.
- Projects: list, create, rename, delete. Members: list, add by email, change role, remove. Roles: owner, admin, member, with a fixed permission matrix.
- Board: drag between status columns, quick add, client-side filters, task drawer (title, description, status, assignee, subtasks), list view with server pagination and filters, notes.
- Real-time updates depend on the backend Socket.IO server (BE-18), which is not built yet.
- Not in scope: comments, attachments, notifications, offline mode, AI features.
- Tests: unit tests only, for costly logic. No E2E or Lighthouse CI.
- A public landing page at `/` introduces the product and offers "Try the demo".

## Brand Commitments

- The name stays "Project Camp". The logo is redrawn to fit the new visual system.
- The earlier "Trailhead" look (pine green, trail-blaze bars, the forest login panel) is retired.
- Owner's words for the look: "very standard, top notch professional", "not fancy", "modern, sleek, yet easy to the eyes", like Apple's UI: simple to use, smooth, subtle refinement. It must not look like stock shadcn/ui components "straight away", for example the usual input borders.

## Evidence on Hand

- Seed data from the backend (`pnpm seed:docker`): users alice, bob, carol (verified) and dave (unverified), with projects, tasks, subtasks and notes. The demo account is alice; its password is public on purpose.
- No testimonials, client names, usage numbers or benchmarks exist. Do not invent them. Performance numbers come only from real measurements.

## Product Principles

1. The state of the work is readable at a glance; every screen serves the board.
2. Frequent actions feel instant (optimistic updates); remote changes are shown clearly but calmly.
3. Familiar patterns win on working screens: a user of Linear, Jira or Trello is at home in seconds.
4. Quality is in the details nobody announces: focus, keyboard, contrast, no layout shift, long content.
5. Show the real product, never claims it cannot back.

## Accessibility & Inclusion

WCAG 2.2 AA: contrast checked for both themes, full keyboard use including the board, visible focus, reduced-motion support, touch targets of at least 24 px.
