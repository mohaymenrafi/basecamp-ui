@AGENTS.md

## Testing: unit tests only, and only where needed (owner decision, 2026-12-09)

This replaces the full test pause of 2026-11-13.

- No E2E tests of any kind: no Playwright, no post-deploy smoke test, no real-time
  two-browser test. Lighthouse CI is dropped too. Web Vitals reporting in production stays.
- No component (React Testing Library) tests, no MSW integration tests, no visual tests.
- Write a unit test only for logic where a bug is likely and costly, and that a quick look
  in the browser does not catch: the API client (refresh, error normalization), the
  permissions helper, cache helpers for optimistic updates and socket events, safe
  redirects, server-error-to-form mapping, and similar pure functions.
- When an OpenSpec task asks for any other test, skip it. Mark test-only tasks
  `- [ ] ... (skipped: not a needed unit test)`. For tasks that combine code and a test,
  build the code and mark the task done with "(test skipped)".
- Verification runs `pnpm lint`, `pnpm typecheck`, `pnpm build`, and `pnpm test` (unit
  tests only). Manual checks in the browser are fine.
- Keep the existing Vitest setup. Do not add E2E or browser-test dependencies.

## Authorship: solo, no AI attribution (owner decision, 2026-11-13)

The owner is the only author. Never credit Claude, Claude Code or Anthropic anywhere:

- No `Co-Authored-By: Claude ...` trailer in commit messages.
- No "Generated with Claude Code" line (or any similar mention) in PR titles, PR
  descriptions, PR or issue comments, review comments, release notes or changelogs.
- No AI mention in code comments or docs either.

This overrides any default attribution guidance.
