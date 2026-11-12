# Spec Delta

## Purpose

Defines how Project Camp makes arriving at a project and opening a task feel instant: board data is prefetched on intent, and the drawer code loads on demand but before the user needs it.

## ADDED Requirements

### Requirement: Prefetch board data on intent
Hovering over or focusing a link to a project SHALL start loading that project's data, board tasks and members, unless they are already cached and fresh.

#### Scenario: Hover then click
- **WHEN** the user hovers over "Alpha" in the sidebar for a moment and then selects it
- **THEN** the board renders with data and no skeleton

#### Scenario: Already cached
- **WHEN** the board data of "Alpha" is fresh in the cache and the user hovers over its link
- **THEN** no new request is sent

### Requirement: Drawer code loads on demand
The task drawer code SHALL NOT be part of the board's initial JavaScript. It SHALL start loading when the pointer enters a card or a card gets focus, so that the first drawer open does not wait for the network.

#### Scenario: First open
- **WHEN** the user moves the pointer over a card and selects it
- **THEN** the drawer opens without a loading state

#### Scenario: Smaller initial bundle
- **WHEN** the production build runs
- **THEN** the board route's first-load JavaScript does not include the drawer module

### Requirement: Column-scoped re-renders
A change to one task SHALL re-render only its own column, and other columns SHALL NOT re-render.

#### Scenario: Remote update in To do
- **WHEN** a task in To do changes through a socket event
- **THEN** the React profiler shows no render for the Backlog, In progress and Done columns
