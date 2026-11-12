# Spec Delta

## Purpose

Defines how Project Camp users notice board changes made by other members, visually and through screen readers, and how the task drawer protects edits in progress from remote updates.

## ADDED Requirements

### Requirement: Changed-card highlight
When another member creates or changes a task, its card SHALL show a highlight and the avatar of that member for 2 seconds. The user's own changes SHALL NOT be highlighted. With `prefers-reduced-motion: reduce`, the highlight SHALL show without animation.

#### Scenario: Teammate moves a card
- **WHEN** rafi moves "Fix login" to Done
- **THEN** the card in Done shows the highlight and rafi's avatar for 2 seconds

#### Scenario: Own change
- **WHEN** the user drags a card
- **THEN** no highlight shows

### Requirement: Remote changes move smoothly
When another member's change moves cards on the board, the cards SHALL slide from their old positions to their new ones in 240 ms, and a new card SHALL fade in at its place. The user's own changes SHALL NOT slide. Changes SHALL apply instantly when a drag is active, when the tab is hidden, when more than 10 cards would move, or when the user prefers reduced motion. A card SHALL move between columns visibly only when its old and new places are both in view in their columns; otherwise it SHALL appear in place. A sliding change SHALL NOT add layout shift.

#### Scenario: Teammate moves a card across the board
- **WHEN** a teammate moves "Fix login" from To do to Done
- **THEN** the card slides from To do to the top of Done, the cards below it in To do slide up, and the cards in Done slide down

#### Scenario: New place scrolled out of view
- **WHEN** the user has scrolled Done down and a teammate moves a task to Done
- **THEN** the task appears at the top of Done without flying, and the visible Done cards do not jump

#### Scenario: Own change
- **WHEN** the user drags a card to Done
- **THEN** the card does not slide again after the drop

#### Scenario: Reduced motion
- **WHEN** a user who prefers reduced motion sees a teammate's move
- **THEN** the card appears in its new place at once, with the static highlight

#### Scenario: No layout shift
- **WHEN** a teammate's move slides cards on the board
- **THEN** the DevTools Performance panel records no layout shift for it

### Requirement: Screen-reader announcements
Remote board changes SHALL be announced in a polite live region with text such as "rafi moved Fix login to Done", "rafi added Write docs" or "rafi deleted Old task". At most one announcement SHALL be made every 2 seconds. If several changes happen in that time, the app SHALL announce a summary such as "3 tasks changed".

#### Scenario: Single change
- **WHEN** rafi moves "Fix login" to Done
- **THEN** the live region text becomes "rafi moved Fix login to Done"

#### Scenario: Burst
- **WHEN** 3 changes arrive within 1 second
- **THEN** one announcement "3 tasks changed" is made

### Requirement: Edit conflict notice
If a remote update arrives for the open task while the user is editing the title or description, the app SHALL NOT overwrite the field. It SHALL show "Another member changed this task." with a "Show latest" button. "Show latest" SHALL replace the field with the server value. Fields the user is not editing SHALL update normally.

#### Scenario: Remote change while typing
- **WHEN** the user is typing in the description and a teammate changes the description
- **THEN** the user's text stays and the notice "Another member changed this task." shows with "Show latest"

#### Scenario: Show latest
- **WHEN** the user selects "Show latest"
- **THEN** the field shows the teammate's version and the notice closes

#### Scenario: Unrelated field
- **WHEN** the user edits the description and a teammate changes the status
- **THEN** the status select updates and no notice shows
