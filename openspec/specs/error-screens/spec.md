# error-screens Specification

## Purpose
Defines what Project Camp Web shows for unknown routes and unexpected errors, and guarantees that unexpected errors are reported.

## Requirements

### Requirement: Not found page
An unknown route SHALL show "This page does not exist." with a "Go to projects" action.

#### Scenario: Mistyped URL
- **WHEN** a user opens `/projcts`
- **THEN** the page shows "This page does not exist." and "Go to projects"

### Requirement: App error boundary
An unexpected render error on an authenticated page SHALL show "Something went wrong. We recorded the error." with "Reload" and "Go to projects" actions, and SHALL send the error to Sentry. A failure of the root layout SHALL show the same message from a global boundary.

#### Scenario: Component throws
- **WHEN** a page component throws during render
- **THEN** the error screen shows inside the shell and Sentry receives the error

#### Scenario: Reload
- **WHEN** the user selects "Reload" on the error screen
- **THEN** the page renders again
