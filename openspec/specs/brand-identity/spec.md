# brand-identity Specification

## Purpose
Defines the shared brand of Project Camp Web: the logomark and wordmark, the app icons, the link preview that appears when someone shares a URL, and the browser chrome color.

## Requirements

### Requirement: Logomark and wordmark
The app SHALL use one logomark and one wordmark wherever the brand appears, as defined in `docs/design-system.md` sections 3.1 and 3.2. Where the wordmark text is next to the mark, the mark SHALL be hidden from assistive technology, so the name is read once.

#### Scenario: Screen reader reads the name once
- **WHEN** a screen reader reaches the wordmark
- **THEN** it reads "Project Camp" one time and does not announce the image

#### Scenario: Same mark in both themes
- **WHEN** the page uses the dark theme
- **THEN** the mark keeps the graphite tile, the light tent and the orange dot, the same as the app icon

### Requirement: App icons
Browsers SHALL show the logomark as the tab icon, and iOS SHALL use a 180 × 180 px version for the home screen. The default Next.js favicon SHALL NOT be served.

#### Scenario: Browser tab
- **WHEN** a user opens any page
- **THEN** the tab shows the graphite tent mark

#### Scenario: Default icon removed
- **WHEN** a client requests `/favicon.ico`
- **THEN** the response is not the Next.js default icon

### Requirement: Link preview
Every page SHALL provide Open Graph and Twitter card metadata with the title "Project Camp", the description "A Kanban board for small teams. Changes from teammates appear live.", and a 1200 × 630 image with the brand field composition from design system section 3.4 and the alt text "Project Camp: a Kanban board where changes from teammates appear live." The image SHALL be generated at build time.

#### Scenario: Share the production link
- **WHEN** someone pastes `https://camp.mhrafi.dev` into an app that shows link previews
- **THEN** the preview shows the brand image, the title and the description

#### Scenario: Built statically
- **WHEN** `pnpm build` runs
- **THEN** the build output lists the link preview image and both icons as static

### Requirement: Browser chrome color
Each page SHALL declare a theme color that matches the canvas: `#F4F7F8` for light system appearance and `#0D1417` for dark.

#### Scenario: Mobile browser in dark mode
- **WHEN** a phone set to dark appearance opens the app
- **THEN** the browser chrome uses `#0D1417`
