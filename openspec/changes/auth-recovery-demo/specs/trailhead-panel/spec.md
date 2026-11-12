# Spec Delta

## Purpose

Defines the panel next to the Project Camp auth forms that shows a first-time visitor, often a reviewer, what the product does and how live updates look, without slowing the auth pages.

## ADDED Requirements

### Requirement: Trailhead panel on wide screens
From a window width of 1024 px, every auth page SHALL show a panel next to the form with the headline "Your team moves the work. Everyone sees it at once.", the sentence "Plan tasks on one board. Changes from teammates appear live, with no reload." and a miniature board with four status columns. Below 1024 px the panel SHALL NOT render.

#### Scenario: Desktop login
- **WHEN** a visitor opens `/login` in a 1440 px wide window
- **THEN** the form shows on the left and the panel with the headline, the sentence and the miniature board shows on the right

#### Scenario: Phone login
- **WHEN** a visitor opens `/login` on a 375 px wide screen
- **THEN** only the form shows

### Requirement: One live-change demonstration
Once per page load, the miniature board SHALL show one card moving from In progress to Done, the other cards making room, the column counts changing, and the moved card highlighting with a teammate's avatar, as defined in `docs/design-system.md` section 12.3. When the user prefers reduced motion, the board SHALL show the final state with the highlight and no movement.

#### Scenario: First view
- **WHEN** the login page has loaded for 3.5 seconds
- **THEN** "Ship the pricing page" is at the top of Done, In progress shows 1 and Done shows 3

#### Scenario: Reduced motion
- **WHEN** a visitor who prefers reduced motion opens `/login` on a wide screen
- **THEN** the board shows the final state with the highlighted card and nothing moves

### Requirement: The panel costs nothing
The panel SHALL use only server-rendered HTML and CSS: no JavaScript and no images. The miniature board SHALL be hidden from assistive technology and SHALL contain no focusable element. The headline and the sentence SHALL stay readable by assistive technology.

#### Scenario: Bundle unchanged
- **WHEN** the production build runs
- **THEN** the first-load JavaScript of `/login` is the same with and without the panel

#### Scenario: Screen reader
- **WHEN** a screen-reader user moves through the login page
- **THEN** they hear the headline and the sentence, and nothing from the miniature board
