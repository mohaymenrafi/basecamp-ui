# Spec Delta

## Purpose

Lets each Project Camp user choose light, dark or system appearance, remembers the choice in the browser, and applies it before the first paint so that the page never flashes the wrong theme.

## ADDED Requirements

### Requirement: Theme choice
The topbar SHALL offer Light, Dark and System. The choice SHALL apply at once and be remembered in this browser. System SHALL follow the operating system setting, including changes while the app is open. With no stored choice, the app SHALL use System.

#### Scenario: Choose dark
- **WHEN** the user selects Dark
- **THEN** the app turns dark at once and stays dark after a reload

#### Scenario: System follows the OS
- **WHEN** the choice is System and the OS switches to dark mode
- **THEN** the app turns dark without a reload

### Requirement: No flash of the wrong theme
The stored theme SHALL apply before the first paint on every page, including the login page.

#### Scenario: Reload in dark mode
- **WHEN** a user with Dark stored reloads `/login`
- **THEN** no light frame shows before the dark page

### Requirement: Storage failures are safe
If browser storage is not available, the app SHALL use System and SHALL NOT throw.

#### Scenario: Private mode with blocked storage
- **WHEN** reading `localStorage` throws
- **THEN** the app renders with the system theme

### Requirement: Dark theme contrast
The dark theme SHALL meet WCAG 2.2 AA contrast: at least 4.5:1 for body text, and at least 3:1 for large text, UI component boundaries and focus indicators.

#### Scenario: Muted text in dark mode
- **WHEN** secondary text renders on the dark canvas
- **THEN** its contrast ratio is at least 4.5:1

### Requirement: Browser chrome matches the theme
The `theme-color` of the page SHALL match the canvas of the active theme, including when the user forces Light or Dark against the system setting.

#### Scenario: Forced dark on a light system
- **WHEN** the system uses light appearance and the user selects Dark
- **THEN** the mobile browser chrome turns #0D1417
