---
version: 1
slug: "src-app"
primary_target: "src/app"
related_targets: []
---

## Scope

The authenticated app and the auth screens of Project Camp (src/app). Mode: Operate. The landing page at `/` gets its own brief later (Persuade).

## Audience and task

Small teams check and move work many times a day; Upwork clients try the demo once and judge the craft in two minutes. Constraints: PRD-frontend.md behaviour and copy, WCAG 2.2 AA in light and dark, no layout shift.

## Direction contract

THESIS: The board as a well-made instrument (Dieter Rams for Braun: SK4, ET66, T3). Refuses the stock shadcn screen of outlined inputs, one blue accent and flat grey cards.

OWN-WORLD: Warm grey housing (#ECEBE7) holds white work panels (#FBFBF9) with soft 14 to 18 px radii. Ink #1D1D1B, never pure black; muted #74736E. Controls are keys: light, raised, a 1 px top highlight, one faint drop shadow, and a shallow press-in on active. Inputs are recessed wells, a touch lighter than the housing. Owner steer: controls must stand out through lightness and contrast, not heavy or dark shadows. Shadows stay faint (alpha 0.04 to 0.10) and never make a control look dark or grey-on-grey. One green lamp (#4C9A5E) means live and success; one orange key (#E8692E) is used sparingly for the single most important action of a screen at most. Status reads as small lamps and subtask tick dots.

STORY: The visitor sees the state of the project at a glance, trusts the finish, and moves a card without thinking.

FIRST VIEWPORT: Housing-coloured sidebar (brand, projects with lamps, project nav) on the left; one large white panel holds the header (project name, live lamp, view keys, dark "New task" key), a search well with filter keys, and four column wells with white cards.

FORM: Braun Instrument, my top-ranked grounded candidate (1 of 7), chosen as the pick card over the assigned Platform Signage. seed:1ee830acb14a2c79

FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance

## Signature

Tactile keys and lamps: every button presses in by 1 px with a softened shadow over 120 ms; the live lamp breathes once when a teammate's change lands.
