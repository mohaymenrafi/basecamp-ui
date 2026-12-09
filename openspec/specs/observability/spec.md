# observability Specification

## Purpose
Defines how Project Camp Web reports browser errors and real-user performance data, how events link to releases and API logs, and which data must never leave the browser.

## Requirements

### Requirement: Browser errors reach Sentry with readable stacks
Uncaught browser errors and errors caught by error boundaries SHALL be sent to Sentry. Each event SHALL carry the release (git SHA) and the environment. Production stack traces SHALL resolve to source files through uploaded source maps. Source maps SHALL NOT be served publicly.

#### Scenario: Production error
- **WHEN** a component throws in production
- **THEN** Sentry shows the event with the release SHA, `environment: production`, and a stack trace with original file names

#### Scenario: Source maps are not public
- **WHEN** a user requests a `.map` file from the production site
- **THEN** the response is 404

### Requirement: No sensitive data in monitoring
Monitoring events SHALL NOT include request bodies, cookies or password field values. Session Replay SHALL be off.

#### Scenario: Error during login
- **WHEN** an error happens while the login form holds a password
- **THEN** the Sentry event contains no password value and no cookie header

### Requirement: Sampled tracing
Performance traces SHALL be sampled at 10 % in production.

#### Scenario: Sample rate
- **WHEN** the production build initializes Sentry
- **THEN** the trace sample rate is 0.1

### Requirement: API request correlation
Each API request SHALL add a breadcrumb with method, path and status. When the tracing headers are on (they are, since BE-15 is done), the breadcrumb SHALL also hold the request's `X-Request-Id`, so that an error can be matched to the API log line.

#### Scenario: Error after a failed request
- **WHEN** an error event follows a failed `PATCH` request
- **THEN** the event breadcrumbs include that request's method, path and status, and its `X-Request-Id` when the tracing flag is on

### Requirement: Real-user Web Vitals per route
Production pages SHALL report Web Vitals to Vercel Speed Insights, grouped by route pattern (for example `/projects/[projectId]/board`), not by the real URL. In development, each metric SHALL be logged to the console with its name, value and rating.

#### Scenario: Board visit
- **WHEN** a user visits `/projects/abc/board` in production
- **THEN** Speed Insights records the metrics under `/projects/[projectId]/board`

#### Scenario: Development logging
- **WHEN** a developer loads a page in development
- **THEN** the console shows LCP, CLS, FCP and TTFB entries with their rating
