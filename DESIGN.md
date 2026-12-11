---
name: Project Camp
description: A Kanban board for small teams where changes from teammates appear live.
colors:
  housing: "oklch(0.94 0.004 95)"
  lane: "oklch(0.958 0.004 95)"
  panel: "oklch(0.988 0.002 95)"
  raised: "oklch(1 0 0)"
  well: "oklch(0.968 0.003 95)"
  line: "oklch(0.905 0.005 95)"
  line-strong: "oklch(0.6 0.007 95)"
  ink: "oklch(0.225 0.004 95)"
  ink-muted: "oklch(0.47 0.007 95)"
  ink-faint: "oklch(0.64 0.006 95)"
  graphite-key: "oklch(0.27 0.005 95)"
  graphite-key-hover: "oklch(0.34 0.005 95)"
  key-face: "oklch(0.985 0.002 95)"
  signal-lamp: "oklch(0.56 0.1 150)"
  key-orange: "oklch(0.66 0.17 45)"
  danger: "oklch(0.53 0.17 29)"
  status-todo: "oklch(0.55 0.11 250)"
  status-progress: "oklch(0.62 0.13 65)"
typography:
  display:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, system-ui, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 600
    lineHeight: "2.125rem"
    letterSpacing: "-0.02em"
  hero:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, system-ui, sans-serif"
    fontSize: "2.5rem"
    fontWeight: 600
    lineHeight: "2.875rem"
    letterSpacing: "-0.025em"
  title:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, system-ui, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: "1.75rem"
    letterSpacing: "-0.012em"
  heading:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: "1.5rem"
    letterSpacing: "-0.005em"
  body:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: "1.25rem"
  small:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, system-ui, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 400
    lineHeight: "1.125rem"
  caption:
    fontFamily: "-apple-system, BlinkMacSystemFont, SF Pro Text, Segoe UI, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 400
    lineHeight: "1rem"
    letterSpacing: "0.01em"
rounded:
  sm: "5px"
  md: "8px"
  lg: "10px"
  xl: "12px"
  2xl: "14px"
  3xl: "18px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "12px"
  lg: "16px"
  xl: "24px"
  2xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.graphite-key}"
    textColor: "{colors.key-face}"
    rounded: "{rounded.lg}"
    height: "36px"
    padding: "0 14px"
  button-primary-hover:
    backgroundColor: "{colors.graphite-key-hover}"
  button-key:
    backgroundColor: "{colors.raised}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    height: "36px"
    padding: "0 14px"
  input:
    backgroundColor: "{colors.well}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    height: "36px"
    padding: "0 12px"
  input-focus:
    backgroundColor: "{colors.raised}"
  card:
    backgroundColor: "{colors.raised}"
    rounded: "{rounded.2xl}"
    padding: "16px"
  content-panel:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.3xl}"
  badge:
    rounded: "{rounded.full}"
    height: "20px"
    padding: "0 8px"
---

# Design System: Project Camp

The full reference is `docs/design-system.md`. Token values live in
`src/app/globals.css`.

## Overview

**Creative North Star: "The Braun Instrument"**

Project Camp looks like a well-made instrument by Dieter Rams for Braun. The
app is a warm grey housing. Work sits on white panels. Controls are light keys
that press in by one pixel. Text fields are shallow wells that turn white when
focused. One green lamp means "live". Orange appears once, as the dot in the
logomark.

It is an Operate surface for small teams, and a portfolio piece for clients.
It must read as professional product software: calm, precise, easy on the
eyes, like Apple's own apps. Quality shows in the details, not in decoration.
It rejects the stock shadcn/ui look (grey borders on every input and button)
and anything fancy: no gradients, glass, glows or illustration.

Controls stand out because they are lighter than what is behind them, not
because of shadows. Every shadow is faint.

**Key Characteristics:**

- Warm grey housing, white work panels, white keys.
- Recessed wells for typing, raised keys for pressing.
- One graphite key per view for the main action.
- A green lamp for live, success and focus. Nothing else is green.
- Status and identity shown as small round lamps next to text.
- The platform face (SF Pro, Segoe UI), two weights.

## Colors

Warm neutrals with a hint of yellow (hue 95), one green signal and one
orange accent.

### Primary

- **Graphite Key** (oklch(0.27 0.005 95), #272624): the main action button,
  checked checkboxes, the logomark tile. One per view.

### Secondary

- **Signal Lamp** (oklch(0.56 0.1 150), #458554): live status, success, the
  focus ring and caret, the Done status.

### Tertiary

- **Key Orange** (oklch(0.66 0.17 45), #E36927): the logomark dot only.

### Neutral

- **Housing** (#ECEBE8): app background, sidebar, topbar, auth page.
- **Lane** (#F2F1EE): board lanes, disabled fields, skeletons.
- **Panel** (#FBFBFA): the main content panel.
- **Raised** (#FFFFFF): keys, cards, dialogs, menus, the auth card.
- **Well** (#F5F4F2): text fields at rest.
- **Ink** (#1C1C1A), **Ink Muted** (#5C5B56), **Ink Faint** (#8D8C88): text.
- **Line** (#E0E0DC), **Line Strong** (#81807C): dividers; 3:1 edges.

### Named Rules

**The One Lamp Rule.** Green means live, success or focus. Never use it for
decoration or for an ordinary button.

**The One Key Rule.** One graphite key per view. Every other action is a
light key or a ghost button.

## Typography

**Body Font:** the platform face (`-apple-system`, SF Pro Text, Segoe UI,
system-ui).

**Character:** neutral and native. It renders at once with no font download,
and it feels at home on a Mac.

### Hierarchy

- **Hero** (600, 40/46, −0.025em): the landing headline, from 768 px.
- **Display** (600, 28/34, −0.02em): auth headings.
- **Title** (600, 20/28, −0.012em): page titles.
- **Heading** (600, 16/24): section and dialog titles.
- **Body** (400, 14/20): default UI text; 600 for buttons and labels.
- **Small** (400, 13/18): field labels (600), help text, tooltips.
- **Caption** (400, 12/16, +0.01em): meta, counts, badges.

**The Two Weights Rule.** Only 400 and 600. Hierarchy comes from size and
color, never from a third weight.

## Layout

A 4 px grid. The shell is a 248 px sidebar and a 52 px topbar on the housing,
with no borders, around one white content panel (18 px radius, 8 px from the
right and bottom window edges) that scrolls on its own. Page gutter 24 px.
Projects grid: 1 / 2 / 3 columns at < 768 / 768–1023 / ≥ 1024 px, max
1200 px. The board has four lanes of `minmax(232px, 1fr)`. Auth pages center
a 400 px card on the housing. Control heights: 28, 36 (default) and 40 px.

## Elevation & Depth

Depth comes from lightness first: housing < lane < well < panel < raised.
Shadows only confirm it and stay faint (drop-shadow alpha 10 % or less).

- **Key** (hairline 9 %, 1 px drop 6 %, white top highlight): light buttons,
  select triggers, the active sidebar row.
- **Key pressed** (hairline 10 %, inner 1 px shade 6 %): a key while pressed.
- **Primary** (dark hairline, 1 px drop 10 %): the graphite key.
- **Well** (inner hairline 15 %, inner 1 px shade 4 %): text fields.
- **Card** (hairline 6 %, 1 px drop 5 %): cards.
- **Panel** (hairline 5 %, 1 px 3 px drop 5 %): the content panel, auth card.
- **Overlay** (hairline 7 %, 12 px 32 px drop 14 %): menus, dialogs, toasts.

**The Faint Shadow Rule.** If a shadow is the first thing you notice, it is
too strong.

## Shapes

Soft, consistent rounded rectangles. 10 px for controls, 12 px for menus and
task cards, 14 px for project cards and dialogs, 18 px for the content panel,
the auth card and lanes. Badges, lamps and avatars are fully round. Nested
radii follow outer = inner + inset.

## Components

### Buttons

- **Shape:** 10 px radius, 36 px high (28 small, 40 large).
- **Primary:** the graphite key with a light face.
- **Light key (outline, secondary):** white, key shadow; it darkens 3 % on
  hover.
- **Press:** every key moves down 1 px over 120 ms and loses its drop shadow.
- **Ghost:** transparent; `fill-hover` on hover.

### Inputs / Fields

- **Style:** a well: off-white fill, inner hairline, 10 px radius, no border.
- **Focus:** the well turns white, with a 1 px green inner edge and a soft
  3 px green halo.
- **Error:** a 1 px red inner edge. **Disabled:** lane fill, faint text.

### Cards / Containers

- **Project card:** white, 14 px radius, card shadow, 16 px padding; a
  slightly deeper shadow on hover and a 1 px press.
- **Content panel:** off-white, 18 px radius, panel shadow.

### Chips

- **Badge:** 20 px pill, `caption` 600, neutral fill; status badges add an
  8 px lamp.

### Navigation

- **Sidebar rows:** 32 px, 10 px radius, on the housing. The current page is
  a white key. Hover uses `fill-hover`.

### Lamps

A round 10 px dot (8 px in badges) in a status or identity color, always next
to a text label.

## Do's and Don'ts

### Do:

- **Do** make pressable things keys and typeable things wells.
- **Do** keep drop-shadow alphas at 10 % or less.
- **Do** use one graphite key per view for the main action.
- **Do** put status and identity in small round lamps next to text.
- **Do** run `pnpm check:contrast` after any color change.

### Don't:

- **Don't** put grey borders around inputs and buttons (the stock shadcn
  look).
- **Don't** make controls stand out with dark or heavy shadows.
- **Don't** use green for anything but live, success and focus.
- **Don't** use gradients, glass, glows, or decorative illustration.
- **Don't** use a third font weight or all-caps labels.
