# app-foundation Specification

## Purpose
Defines the base guarantees that every page of Project Camp Web gets: validated public configuration, security headers, self-hosted fonts, an API preconnect, an accessible base theme and text rendering with no HTML injection.

## Requirements

### Requirement: Public configuration is validated at build time
The web app SHALL validate the public environment variables `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_SOCKET_URL`, `NEXT_PUBLIC_APP_ENV` and `NEXT_PUBLIC_SENTRY_DSN` before it builds. `NEXT_PUBLIC_APP_ENV` MUST be one of `local`, `preview` or `production`. `NEXT_PUBLIC_DEMO_USERNAME` and `NEXT_PUBLIC_DEMO_PASSWORD` SHALL be optional. The repository SHALL contain `.env.example` that lists every variable from PRD section 20.2 with no secret values.

#### Scenario: Missing required variable
- **WHEN** the build runs and `NEXT_PUBLIC_API_URL` is not set
- **THEN** the build fails with a message that names `NEXT_PUBLIC_API_URL`

#### Scenario: Invalid environment name
- **WHEN** the build runs with `NEXT_PUBLIC_APP_ENV=staging`
- **THEN** the build fails with a message that lists the allowed values

#### Scenario: Optional demo variables absent
- **WHEN** the build runs without the demo variables
- **THEN** the build succeeds

### Requirement: Security headers on every response
Every HTML response from the web host SHALL include `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin` and `X-Frame-Options: DENY`. The `connect-src` directive of the CSP SHALL allow `self`, the API origin over `https:` and `wss:`, and the Sentry ingest host. The `frame-ancestors` directive SHALL be `'none'`.

#### Scenario: Headers present
- **WHEN** a client requests any page
- **THEN** the response carries all four headers with the values above

#### Scenario: API and socket connections are allowed
- **WHEN** the page connects to the configured API origin over HTTPS or WebSocket
- **THEN** the CSP does not block the connection

### Requirement: Self-hosted font with stable layout
The web app SHALL load one font family, in two weights or fewer, from its own origin, with `font-display: swap`, the Latin subset and fallback metric adjustment on. The page SHALL NOT request fonts from a third-party origin.

#### Scenario: No third-party font request
- **WHEN** a user loads any page
- **THEN** every font file comes from the web app origin

### Requirement: API origin preconnect
The root HTML document SHALL include a preconnect hint to the API origin with `crossorigin="use-credentials"`.

#### Scenario: Preconnect present
- **WHEN** a user loads any page
- **THEN** the document head contains a preconnect link to `NEXT_PUBLIC_API_URL` with credentialed CORS mode

### Requirement: Accessible base theme
The light and dark token sets SHALL meet WCAG 2.2 AA contrast: at least 4.5:1 for text and at least 3:1 for large text, form-control boundaries, status markers and focus indicators. Form controls (inputs, selects, checkboxes, outline buttons) SHALL draw their boundary with the `line-strong` token, never with the decorative `line` token. Every interactive element SHALL show a visible focus indicator when it receives keyboard focus. The repository SHALL check every token pair listed in `docs/design-system.md` section 4.3 with `pnpm check:contrast`, which SHALL fail when a pair fails or a token is missing.

#### Scenario: Text contrast
- **WHEN** primary or secondary text renders on the canvas, a lane or a surface
- **THEN** its contrast ratio is at least 4.5:1

#### Scenario: Input boundary
- **WHEN** an empty text input renders on a surface
- **THEN** its border has at least 3:1 contrast against the surface

#### Scenario: Keyboard focus is visible
- **WHEN** a user moves focus to a button, link or input with the keyboard
- **THEN** a focus ring with at least 3:1 contrast against its background appears

#### Scenario: Contrast regression
- **WHEN** a change lightens `line-strong` below 3:1 against the canvas
- **THEN** `pnpm check:contrast` fails and names the pair

### Requirement: Only design-system styles exist
The styling setup SHALL expose only the tokens of `docs/design-system.md`: semantic colors, the six type roles, the weights 400 and 600, the radius scale and the strong easing curves. Tailwind's default color palette, font weights, font sizes and `ease-in` SHALL NOT generate CSS. The app SHALL NOT synthesize bold or italic faces.

#### Scenario: Off-system color
- **WHEN** a component uses the class `bg-blue-500`
- **THEN** the build generates no rule for it

#### Scenario: Off-system weight
- **WHEN** a component uses the class `font-medium`
- **THEN** the build generates no rule for it, and the scratch page shows the unstyled text so the class is replaced

### Requirement: Touch-friendly form controls
On devices with a coarse pointer, text inputs, textareas and selects SHALL use text of at least 16 px, and default-size controls SHALL be at least 40 px tall. Icon buttons smaller than 40 px SHALL have a hit area of at least 40 × 40 px.

#### Scenario: No zoom on focus in iOS Safari
- **WHEN** a user on iOS Safari focuses a text input
- **THEN** the page does not zoom in

#### Scenario: Touch target
- **WHEN** a touch user taps 4 px outside the visible edge of a 28 px icon button
- **THEN** the button receives the tap

### Requirement: User text never renders as HTML
The web app SHALL render all user-provided text as text. The codebase SHALL NOT use `dangerouslySetInnerHTML`. Lint SHALL fail if it appears.

#### Scenario: Lint blocks raw HTML injection
- **WHEN** a source file uses `dangerouslySetInnerHTML`
- **THEN** `pnpm lint` fails
