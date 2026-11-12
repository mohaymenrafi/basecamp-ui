# Tasks

## 1. Environment

- [ ] 1.1 Confirm BE-22 (public image, seed script, Mailpit SMTP env); stop and report if missing
- [ ] 1.2 Write `e2e/docker-compose.yml` per design decision 1 and the `e2e:up` and `e2e:down` scripts; verify that `pnpm e2e:up` reaches a healthy API
- [ ] 1.3 Add `@playwright/test`, `playwright.config.ts` per decision 2, and `globalSetup` with seeding per decision 3; verify that an empty test passes

## 2. Flows

- [ ] 2.1 Write `support/mailpit.ts` and E2E-01 and E2E-07; verify both pass
- [ ] 2.2 Write E2E-02 and E2E-05; verify both pass
- [ ] 2.3 Write E2E-03 and E2E-06; verify both pass
- [ ] 2.4 Write E2E-04 with two contexts per decision 4, with video; verify it passes and the video is saved

## 3. Smoke

- [ ] 3.1 Write `e2e/smoke.spec.ts` and `pnpm e2e:smoke`; verify it passes against production with the E2E user

## 4. Verification

- [ ] 4.1 Run the whole suite three times in a row locally; all runs pass
- [ ] 4.2 Copy the E2E-04 video to `docs/media/realtime.webm` (or a GIF under 5 MB) for the README
