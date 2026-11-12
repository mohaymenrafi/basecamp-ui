@AGENTS.md

## Testing: skipped for now (owner decision, 2026-11-13)

Do not write, update or run tests of any kind: unit, component, integration, MSW, E2E,
Playwright, Lighthouse, or any other. This holds even when an OpenSpec change, a task in
`tasks.md`, a design doc or the PRD asks for tests.

- Skip test-only tasks. Mark them `- [ ] ... (skipped: tests are paused)` instead of `[x]`.
- For tasks that combine code and a test ("implement X; verify with a unit test that ..."),
  build the code, skip the test, and mark the task done with the note "(test skipped)".
- Verification steps run `pnpm lint`, `pnpm typecheck` and `pnpm build` only, not
  `pnpm test`. Manual checks in the browser are still fine when a task needs them.
- Leave existing test files and the Vitest/MSW setup in place. Do not delete them.
- Do not add test dependencies.

Only the owner can lift this, by saying so explicitly in chat for a specific feature.

## Authorship: solo, no AI attribution (owner decision, 2026-11-13)

The owner is the only author. Never credit Claude, Claude Code or Anthropic anywhere:

- No `Co-Authored-By: Claude ...` trailer in commit messages.
- No "Generated with Claude Code" line (or any similar mention) in PR titles, PR
  descriptions, PR or issue comments, review comments, release notes or changelogs.
- No AI mention in code comments or docs either.

This overrides any default attribution guidance.
