# Spec Delta

## Purpose

Defines how Project Camp performance is diagnosed during development and reported with measured evidence in the README, and what the README must give a reviewer who has 2 minutes.

## ADDED Requirements

### Requirement: Development attribution mode
In development, adding `?vitals=debug` to any URL SHALL load the attribution build of `web-vitals` and log the LCP element, the INP target element with its input delay, processing time and presentation delay, and the elements that caused layout shifts. Production builds SHALL NOT include this code.

#### Scenario: Debug a slow interaction
- **WHEN** a developer opens the board with `?vitals=debug` and opens a task
- **THEN** the console shows the INP target and its three phases

#### Scenario: Production
- **WHEN** a user adds `?vitals=debug` on production
- **THEN** nothing extra loads

### Requirement: Measured performance section
The README SHALL contain a "Performance" section with a table of route, LCP, INP, CLS and Lighthouse score, showing lab values and field p75 values with the date measured. It SHALL describe three optimizations (waterfall removal, board responsiveness, lazy drawer with preload), each with a "before" number, the change, an "after" number, and a link to the PR. It SHALL include a Lighthouse report screenshot and a Speed Insights screenshot.

#### Scenario: Reviewer reads the section
- **WHEN** a reviewer opens the README Performance section
- **THEN** each of the three studies shows a before value, an after value, and a PR link

### Requirement: Reviewer quick start
The top of the README SHALL say what the app does in one or two sentences, link to the live app with "Try the demo", and show the real-time video. It SHALL state that the demo password is public on purpose and that demo data resets every night.

#### Scenario: Two-minute review
- **WHEN** a reviewer opens the repository
- **THEN** within the first screen they see the summary, the live link and the real-time video

### Requirement: Incidents log
The README SHALL contain an "Incidents" section where each production incident gets one line with date, cause and fix.

#### Scenario: After a rollback
- **WHEN** production was rolled back
- **THEN** the README gains one line with the date, the cause and the fix
