# Spec Delta

## Purpose

The first page a reviewer or potential client sees. It explains Project Camp in one screen and gets the visitor into the demo in one click.

## ADDED Requirements

### Requirement: Static landing page
The route `/` SHALL render the landing page as static HTML. It SHALL make no API call on load and SHALL NOT check the session (FR-LAND-01, FR-LAND-03).

#### Scenario: Visitor opens the root
- **WHEN** anyone opens `/`
- **THEN** the landing page shows, with no request to the API

#### Scenario: Logged-in user opens the root
- **WHEN** a logged-in user opens `/`
- **THEN** the landing page shows; "Log in" takes the user to `/login`, and the route guard sends the user on to `/projects`

### Requirement: Landing content
The page SHALL show, in order: a header with the wordmark, "Log in" and "Try the demo"; a hero with one sentence on what Project Camp does, a primary "Try the demo" button, a secondary "Create an account" link to `/register` and a screenshot of the board; three feature blocks, each with a real product screen; a "How it is built" block with links to the frontend and API repositories on GitHub; and a footer with the author name and a portfolio link.

#### Scenario: Visitor reads the page
- **WHEN** a visitor scrolls the page
- **THEN** the visitor sees the hero, the board, task drawer and members blocks, the "How it is built" block and the footer

#### Scenario: Visitor creates an account
- **WHEN** a visitor selects "Create an account"
- **THEN** the visitor lands on `/register`

### Requirement: Try the demo from the landing page
"Try the demo" SHALL log in with the demo account of FR-AUTH-11 and go to `/projects`. When the demo variables are missing, it SHALL go to `/login` (FR-LAND-02).

#### Scenario: Reviewer starts the demo
- **WHEN** a reviewer selects "Try the demo" and the demo variables are set
- **THEN** the button shows a spinner, and the reviewer lands on `/projects` as the demo user

#### Scenario: Demo not configured
- **WHEN** the demo variables are not set
- **THEN** "Try the demo" is a link to `/login`

#### Scenario: Demo login fails
- **WHEN** the demo login returns an error or the network is down
- **THEN** the page stays, the button becomes active again, and an error toast says what happened

### Requirement: Real screenshots without layout shift
Screenshots SHALL be real captures of the app with seed data, in light and dark, and SHALL follow the current theme. They SHALL be served with `next/image` with explicit sizes, so the page has no layout shift on load (FR-LAND-04, CLS ≤ 0.05).

#### Scenario: Dark theme
- **WHEN** the visitor's theme is dark
- **THEN** every screenshot shows the dark app

#### Scenario: Page loads on a slow connection
- **WHEN** the page loads and the images arrive late
- **THEN** no text or button moves when an image appears
