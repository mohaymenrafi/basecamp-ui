# Project Camp design system: "Trailhead"

| Field | Value |
|---|---|
| Version | 1.0.1 |
| Date | 2026-10-08 |
| Status | Approved for build |
| Owner | Rafi |
| Applies to | Every UI change in `openspec/changes/` |
| Implemented by | `setup-foundation` (tokens, primitives), `brand-identity` (mark, icons, link preview), then every UI change |

This document is the single source of truth for how Project Camp looks, moves and feels. `PRD-frontend.md` owns behavior and copy. This document owns the visual system. If a change's `design.md` disagrees with this document, this document wins, and the change must be fixed in the same PR.

**Rules for using it**

1. Use tokens only. No raw hex, `oklch()`, `px` font sizes or `cubic-bezier()` in components. `setup-foundation` removes Tailwind's default palette, weights, font sizes and weak easings, so off-system values do not compile into classes. The only exceptions are `globals.css` and the generated brand images (`icon`, `apple-icon`, `opengraph-image`), because `ImageResponse` cannot read CSS variables.
2. To change a token, change it here and in `src/app/globals.css` in the same PR, then run `pnpm check:contrast`.
3. Every UI change ends with the design QA pass in section 15.
4. Reference renders of this spec live in `docs/design-system/`: `board-light.png`, `board-dark.png`, `auth-trailhead.png` and `logomark.png`. They are static mocks; if one disagrees with the text, the text wins.

---

## 1. Brief and point of view

**Subject.** A team task tracker that people check many times a day, with live updates from teammates.
**Audience.** Small teams, and reviewers who decide in 2 minutes whether the work is senior.
**Primary job.** Show the state of the work at a glance, and let people change it without friction.

**Point of view: a field guide, not a dashboard.** The name is Project Camp. The world it borrows from is the trail: trail maps, painted trail blazes, ranger signage, forest at dusk. We take three things from that world and nothing else:

1. **The blaze.** Trail markers are small painted vertical bars. In the UI, a blaze is a 4 × 12 px rounded bar that marks a category: a task status or a project. It replaces the generic colored dot.
2. **Pine and spruce.** One deep pine for action and "live", and neutrals tinted toward spruce blue, so the whole palette reads as one family. No cream, no slate-blue SaaS gray.
3. **The trailhead.** The first screen a visitor sees (and the link preview) shows the product in a deep pine field, like a map at the start of a trail.

Everything else is quiet, precise and familiar: sidebar, topbar, Kanban lanes, right-side drawer. A user from Linear, Jira or Trello must feel at home in 10 seconds.

**Where the boldness goes.** The board, and the moment a teammate's change arrives (section 12.2). Everything around them stays calm.

**What we avoid** (the frontend-design skill list): cream backgrounds with terracotta, near-black with acid green, gradient washes, identical cards with one radius and one gray shadow, ALL-CAPS eyebrow labels, meta strings joined with middle dots, `→` glyphs in buttons, monospace data labels, hover-lift cards.

---

## 2. Principles

1. **Color carries meaning or it is not there.** Pine means "act" or "live". Status colors mean status. Red means destruction. Everything else is neutral.
2. **Structure through surfaces, not lines.** Lanes are wells, cards are white, overlays float. Borders are thin and quiet. Shadows exist only on things that float.
3. **One shape language.** Blazes mark categories. Dots mean live state. Dashed outlines mean "a place for something" (an empty slot, an unassigned person, where a dragged card came from).
4. **Motion explains change; it never decorates.** Frequent actions are instant. Remote changes glide, because the user did not cause them and needs to see where things went.
5. **Nothing jumps.** Fixed sizes for things that update, skeletons that match content, no font-weight changes on selection, scrollbar gutters reserved.
6. **The quality floor is invisible.** Contrast, focus, keyboard, reduced motion, touch sizes and long content are handled everywhere, without announcement.

---

## 3. Brand

### 3.1 Logomark

A pine tile with a white tent. The tent has a door cut out of its base, and the two poles cross above the apex. The pole tips continue the exact lines of the tent's sides. It reads at 16 px and holds at 180 px.

```svg
<svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg">
  <rect width="32" height="32" rx="8" fill="var(--brand-mark)"/>
  <path d="M16 9.25 25.75 24.5H6.25Z" fill="var(--brand-mark-fg)"/>
  <path d="M16 16.75 19.6 24.5h-7.2Z" fill="var(--brand-mark)"/>
  <path d="M13.9 5.9 16 9.25l2.1-3.35" fill="none" stroke="var(--brand-mark-fg)"
        stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
</svg>
```

- `Logo` component: `src/components/brand/logo.tsx`. It renders this SVG with `aria-hidden="true"`. The wordmark text next to it carries the name.
- Glyph-only variant (no tile): the two tent paths in `currentColor`, with the door filled by the background color. Use it only where the tile would be too heavy, for example on the brand field.
- The mark is the same in both themes: the `brand-mark` pine tile (#1F6B53) and a white tent, like the app icon. It does not follow `primary`, which turns light mint in dark mode. Never recolor it and never add effects.
- Reference render: `docs/design-system/logomark.png`.

### 3.2 Wordmark

"Project Camp" in IBM Plex Sans 600, 15 px, tracking −0.005em, `ink`. It sits 10 px to the right of a 24 px logomark. In the topbar its left edge aligns with the sidebar row text (16 px from the window edge).

### 3.3 App icons and link preview (built in `brand-identity`)

| File | Content |
|---|---|
| `src/app/icon.tsx` | `ImageResponse`, 32 × 32 PNG of the logomark. Statically generated at build. |
| `src/app/apple-icon.tsx` | `ImageResponse`, 180 × 180 PNG of the logomark, tile without rounded corners (iOS adds its own mask). |
| `src/app/opengraph-image.tsx` | `ImageResponse`, 1200 × 630. Composition in 3.4. Static at build. Alt text in `opengraph-image.alt.txt`. |
| Delete `src/app/favicon.ico` | It is the Next.js default. |

Root metadata in `src/app/layout.tsx`: `metadataBase: new URL("https://camp.mhabdullah.com")`, `title: "Project Camp"` (no template: pages set full titles such as "Log in · Project Camp", so a template would double the suffix), `description: "A Kanban board for small teams. Changes from teammates appear live."`, `openGraph` and `twitter` (`summary_large_image`) that use the generated image. `export const viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F4F7F8" }, { media: "(prefers-color-scheme: dark)", color: "#0D1417" }] }`. The `brand-identity` change builds all of this.

### 3.4 Brand field composition (link preview and trailhead panel)

The link preview (1200 × 630) and the trailhead panel (section 12.3) are the same composition:

- Background `brand-field` (deep pine).
- Top left: the logomark (48 px in the preview) and the wordmark in the dark `ink` (#E4EBED). In the trailhead panel, the root has `class="dark"`, so these are simply `ink` and `ink-muted`.
- Headline (600, tracking −0.02em, `#E4EBED`, balanced): **"Your team moves the work. Everyone sees it at once."**
- Under it, one sentence in the dark `ink-muted` (#9EACB1, 6.0:1 on the field): **"Plan tasks on one board. Changes from teammates appear live, with no reload."**
- A miniature board in dark-theme tokens: 4 lanes with blazes and counts, 1 to 3 small cards each, one card in Done with the teammate glow and an actor avatar.

`ImageResponse` uses flexbox only (no grid) and needs fonts as files: commit `assets/fonts/IBMPlexSans-Regular.ttf` and `IBMPlexSans-SemiBold.ttf` with `OFL.txt` (SIL Open Font License), and read them with `readFile` as the Next.js docs show.

---

## 4. Color

All colors are OKLCH. Neutrals use hue 222 (spruce blue) with very low chroma, so they harmonize with pine (hue 168) and with the To do blue (hue 258). Hex values are for reference and for the contrast script. `src/app/globals.css` uses the OKLCH values.

### 4.1 Tokens

| Token | Light | Dark | Use |
|---|---|---|---|
| `canvas` | `oklch(0.974 0.004 222)` #F4F7F8 | `oklch(0.185 0.012 222)` #0D1417 | App background |
| `lane` | `oklch(0.951 0.007 222)` #EAF0F2 | `oklch(0.208 0.013 222)` #11191C | Board lanes, segmented control track, disabled inputs, skeletons |
| `surface` | `oklch(1 0 0)` #FFFFFF | `oklch(0.235 0.014 222)` #172023 | Cards, sidebar, topbar, tables, auth card |
| `raised` | `oklch(1 0 0)` #FFFFFF | `oklch(0.268 0.015 222)` #1E282B | Menus, popovers, dialogs, drawer, toasts |
| `line` | `oklch(0.912 0.008 222)` #DCE3E6 | `oklch(0.315 0.015 222)` #293337 | Decorative borders and dividers only |
| `line-strong` | `oklch(0.6 0.016 222)` #768387 | `oklch(0.56 0.018 222)` #69777C | Boundaries of interactive controls (≥ 3:1), dashed slots |
| `ink` | `oklch(0.235 0.024 230)` #122027 | `oklch(0.935 0.008 222)` #E4EBED | Primary text and icons |
| `ink-muted` | `oklch(0.485 0.022 230)` #536269 | `oklch(0.735 0.018 222)` #9EACB1 | Secondary text, meta, placeholders, idle icons |
| `ink-faint` | `oklch(0.64 0.016 222)` #828F93 | `oklch(0.56 0.015 222)` #6B777B | Disabled text and purely decorative marks. Never for information. |
| `fill-hover` | `ink` at 5 % | `ink` at 6 % | Hover and keyboard highlight on neutral rows and ghost controls |
| `fill-selected` | `ink` at 8 % | `ink` at 10 % | Active nav row, pressed toggles, secondary buttons |
| `primary` (pine) | `oklch(0.475 0.083 168)` #1F6B53 | `oklch(0.72 0.105 168)` #59BA98 | Primary buttons, links, focus ring, Live dot, teammate glow, Done |
| `primary-hover` | `oklch(0.425 0.078 168)` #145C46 | `oklch(0.77 0.1 168)` #6FC9A8 | Primary button hover |
| `primary-foreground` | white | `oklch(0.2 0.03 168)` #071A13 | Text and icons on `primary` |
| `primary-subtle` | `oklch(0.955 0.024 168)` #E2F6ED | `oklch(0.31 0.045 168)` #16382C | Owner badge, drop-target tint base |
| `danger` | `oklch(0.535 0.17 29)` #BC382D | `oklch(0.71 0.15 29)` #F07969 | Destructive buttons and text, field errors |
| `danger-hover` | `oklch(0.49 0.16 29)` #A82E24 | `oklch(0.76 0.14 29)` #FD8C7D | Destructive button hover |
| `danger-foreground` | white | `oklch(0.2 0.03 29)` #22110E | Text on `danger` |
| `danger-subtle` | `oklch(0.962 0.018 29)` #FEEEEC | `oklch(0.3 0.05 29)` #44241F | Danger-zone tint, danger ghost hover |
| `caution-subtle` | `oklch(0.965 0.035 85)` #FEF2D9 | `oklch(0.31 0.045 80)` #3C2E14 | Conflict notice, preview banner |
| `status-backlog` | `oklch(0.575 0.018 222)` #6E7B81 | `oklch(0.66 0.018 222)` #87959A | Backlog blaze |
| `status-todo` | `oklch(0.545 0.15 258)` #326EC6 | `oklch(0.7 0.13 258)` #6A9FEE | To do blaze |
| `status-progress` | `oklch(0.6 0.125 66)` #B26F19 | `oklch(0.78 0.125 72)` #E9A955 | In progress blaze, Reconnecting dot, caution icons |
| `status-done` | = `primary` | = `primary` | Done blaze |
| `brand-field` | `oklch(0.285 0.046 172)` #0C3127 | same | Trailhead panel and link preview only |
| `brand-mark`, `brand-mark-fg` | `oklch(0.475 0.083 168)` #1F6B53, white | same | Logomark tile and tent, constant across themes |
| `scrim` | `ink` at 32 % | black at 60 % | Dialog backdrop |
| `scrim-soft` | `ink` at 12 % | black at 40 % | Drawer and mobile-sheet backdrop |

**shadcn/ui aliases.** shadcn primitives keep their class names. Map them in `@theme inline`: `background` → `canvas`, `foreground` → `ink`, `card` → `surface`, `popover` → `raised`, `primary` and `primary-foreground` → the pine tokens, `secondary` → `fill-selected` (text `ink`), `muted` → `lane`, `muted-foreground` → `ink-muted`, `accent` → `fill-hover` (text `ink`), `destructive` → `danger`, `border` → `line`, `input` → `line-strong`, `ring` → `primary`.

> **Name trap.** In shadcn, `accent` is the neutral hover surface of menu items and ghost buttons. It is not the brand color. The brand color is `primary`. Never point `--accent` at pine.

### 4.2 Identity palette (avatars and project blazes)

Six outdoor hues at equal lightness and chroma, so no person or project looks louder than another. The hue comes from a stable hash of the user id or project id (`hash(id) % 6`).

| Name | Hue | Light avatar bg / initials | Light blaze | Dark avatar bg / initials | Dark blaze |
|---|---|---|---|---|---|
| clay | 38 | #FDDACF / #6E3524 | #BC6449 | #5B3428 / #FDD3C7 | #D9856B |
| ochre | 82 | #F1E1C4 / #5E4200 | #A4780E | #503C16 / #EFDCB9 | #C09747 |
| moss | 138 | #D6EACF / #2F5222 | #5A9147 | #304727 / #CEE6C6 | #7CAF6A |
| lake | 212 | #C4EBF3 / #005362 | #0092AA | #0B4852 / #B9E8F1 | #31B0C6 |
| dusk | 268 | #D7E3FF / #344575 | #617CC8 | #323E60 / #D0DEFF | #819CE3 |
| heather | 328 | #F3DAF1 / #60365F | #A665A4 | #513450 / #F1D3EF | #C385C1 |

OKLCH recipe: light bg `oklch(0.915 0.042 H)`, initials `oklch(0.40 0.085 H)`, blaze `oklch(0.60 0.12 H)`. Dark bg `oklch(0.37 0.06 H)`, initials `oklch(0.90 0.05 H)`, blaze `oklch(0.70 0.11 H)`. Initials pass 6.8:1 or better in both themes.

### 4.3 Verified contrast (WCAG 2.2 AA)

`pnpm check:contrast` (`scripts/check-contrast.mjs`) parses `globals.css` and asserts every pair below in both themes. CI runs it in `check`.

| Pair | Light | Dark | Need |
|---|---|---|---|
| `ink` on canvas / lane / surface | 15.4 / 14.4 / 16.6 | 15.4 / 14.7 / 13.8 | 4.5 |
| `ink-muted` on canvas / lane / surface | 5.9 / 5.5 / 6.4 | 8.0 / 7.6 / 7.1 | 4.5 |
| `primary` text on canvas / lane / surface | 5.9 / 5.6 / 6.4 | 7.9 / 7.5 / 7.0 | 4.5 |
| `danger` text on canvas / lane / surface | 5.2 / 4.9 / 5.6 | 6.8 / 6.5 / 6.1 | 4.5 |
| `primary-foreground` on `primary` | 6.4 | 7.6 | 4.5 |
| `danger-foreground` on `danger` | 5.6 | 6.7 | 4.5 |
| `primary` text on `primary-subtle` | 5.7 | 5.5 | 4.5 |
| `line-strong` on canvas / lane / surface / raised | 3.7 / 3.4 / 3.9 / 3.9 | 4.0 / 3.8 / 3.6 / 3.3 | 3 |
| Focus ring (`primary`) on canvas / lane / surface | 5.9 / 5.6 / 6.4 | 7.9 / 7.5 / 7.0 | 3 |
| Status blazes on canvas / lane / surface | ≥ 3.5 | ≥ 4.9 | 3 |
| `ink-muted` on `fill-selected` over lane | 4.7 | 5.9 | 4.5 |
| Avatar initials on avatar background (all 6 hues) | ≥ 6.8 | ≥ 7.6 | 4.5 |

`line` is about 1.3:1 and is decorative. It must never be the only thing that identifies an interactive control.

### 4.4 Rules

1. Semantic tokens only. Status colors appear only as blazes, the Reconnecting dot and caution icons, never as filled columns or colored text.
2. Pine means act, live or done: primary buttons and links, the focus ring, checked checkboxes, the drop target, the Live dot, the teammate glow, Done and completion (full progress bars, success icons), and the Owner badge. It never marks selection or navigation state, which stay neutral.
3. Tints are made with `color-mix(in oklab, <token> N%, transparent)` (Tailwind's `/N` opacity modifier), never with new hex values.
4. Placeholders use `ink-muted`, not `ink-faint`.

---

## 5. Typography

### 5.1 Family and weights

IBM Plex Sans through `next/font/google`: weights 400 and 600, Latin subset, `display: "swap"`, fallback adjustment on (PERF-11, PERF-32). Plex is precise and slightly technical, like a field guide, and it is not a default face.

- Lock the weights in `@theme`: `--font-weight-*: initial; --font-weight-normal: 400; --font-weight-semibold: 600;`. shadcn uses `font-medium` (500) in many primitives. Replace it with `font-semibold` or `font-normal` on purpose while restyling. A missing 500 would otherwise fall back to 400 silently.
- `font-synthesis: none` on `html`. No faux bold or italic.
- `-webkit-font-smoothing: antialiased` on `html`.

### 5.2 Scale

Replace Tailwind's default sizes (`--text-*: initial`) with six roles. Sizes are in `rem`, so the browser font-size setting still works.

| Token (`text-*`) | Size / line height | Tracking | Weight | Use |
|---|---|---|---|---|
| `caption` | 12 / 16 | +0.01em | 400, 600 for badges and initials | Meta, timestamps, counts, badges, section labels, table headers |
| `small` | 13 / 18 | 0 | 400, 600 for field labels | Secondary text, field labels, help and error text, tooltips |
| `body` | 14 / 20 | 0 | 400, 600 for buttons and emphasis | Default UI text, inputs, cards, menu items |
| `heading` | 16 / 24 | −0.005em | 600 | Section titles, dialog titles, empty-state titles |
| `title` | 20 / 28 | −0.012em | 600 | Page titles, drawer task title |
| `display` | 28 / 34 | −0.02em | 600 | Auth headings, brand headline |

Hierarchy comes from size and color (`ink` versus `ink-muted`), never from a third weight.

### 5.3 Rules

1. **Never change font weight to show state.** A weight change makes the text wider and moves things. Show selection with fills and color.
2. **Numbers that change use `tabular-nums`:** column counts, "2/5", pagination, the description counter, member counts.
3. **Wrapping.** Headings and short titles: `text-wrap: balance`. Paragraphs: `text-wrap: pretty`. User text that can be one long word (task titles, project names, usernames): `overflow-wrap: anywhere`, so a pasted URL never breaks a card.
4. **Truncation.** Single-line names use `truncate` and show the full text in a tooltip only when cut off. Card titles clamp to 2 lines.
5. **Measure.** Paragraphs stay under 72ch.
6. **Punctuation.** The UI renders an ellipsis as one character: `…` (U+2026). Specs and tests use the same character.
7. **No middle-dot meta strings** ("A · B · C") in the UI. Document titles are the only exception (FR-SHELL-07).
8. Sentence case everywhere. No all-caps labels and no eyebrow labels (PRD 17.3).

---

## 6. Iconography

- `lucide-react`, one import per icon (PERF-42).
- Sizes: 16 px in controls, navigation and menus; 14 px next to `caption` text; 20 px in empty states; 24 px for status icons in auth cards.
- **One stroke weight everywhere.** Lucide scales its stroke with the icon size, so a 14 px icon looks thin and a 20 px icon looks heavy. Fix it globally in `globals.css`:
  ```css
  .lucide { stroke-width: 1.5; }
  .lucide * { vector-effect: non-scaling-stroke; }
  ```
  Every icon then draws a 1.5 px line, which matches the stem of Plex Sans 400 at 14 px. Verify that rendered lucide SVGs carry the `lucide` class.
- Color: `currentColor`. Idle icons are `ink-muted`. Icons in an active or hovered row are `ink`.
- Gap between icon and label: 6 px in `sm` and `md` controls, 8 px in `lg` controls and navigation rows.
- Optical alignment: a button with a leading icon has 2 px less padding on that side.
- An icon without visible text needs `aria-label` on its button. Decorative icons get `aria-hidden="true"` (lucide does this by default).

---

## 7. Space, layout and density

### 7.1 Grid

A 4 px grid. Common steps: 4, 6, 8, 12, 16, 20, 24, 32, 48.

### 7.2 Shell

| Part | Value |
|---|---|
| Topbar | 52 px high, `surface`, 1 px `line` bottom border |
| Sidebar | 248 px wide, `surface`, 1 px `line` right border, 8 px inner padding |
| Content | `canvas`, page gutter 24 px (16 px under 768 px) |
| Page header | 20 px top, 12 px bottom padding, title left, actions right |
| Height | `body` is a `100dvh` flex column. The shell is `flex-1 min-h-0`, so the preview banner can sit above it in normal flow without causing a page scroll. |

### 7.3 Content widths

| Page | Width |
|---|---|
| Projects grid | Max 1200 px, left-aligned. 1 / 2 / 3 columns at < 768 / 768–1023 / ≥ 1024 px. |
| Members and list tables | Max 1200 px |
| Settings and account | Max 640 px column |
| Board | Lanes `grid-template-columns: repeat(4, minmax(232px, 1fr))` with 12 px gaps, board max width 1412 px (lanes cap at 344 px). Four lanes fit with no horizontal scroll from a 1280 px window. Below that, the board area scrolls sideways and the page never does. |
| Drawer | 480 px; full width under 768 px |
| Dialogs | 440 px for forms, 400 px for confirmations; `calc(100% - 32px)` under 768 px |
| Auth | Form card 400 px; the trailhead panel takes the right half from 1024 px |

### 7.4 Control heights

| Size | Height | Use |
|---|---|---|
| `sm` | 28 px | Icon buttons in dense rows, table actions, drawer header icons, inline selects |
| `md` (default) | 32 px | Buttons, inputs and selects in the app |
| `lg` | 40 px | Auth forms, first-run call to action |

On coarse pointers (`@media (pointer: coarse)`), `md` controls grow to 40 px, and `sm` icon buttons keep their look but get a 40 × 40 px hit area through a transparent `::after` with negative inset. Form controls use at least 16 px text on coarse pointers, because iOS Safari zooms the page when it focuses an input with smaller text.

### 7.5 Component spacing

| Component | Spacing |
|---|---|
| Button padding (x) | `sm` 8, `md` 12, `lg` 16 |
| Input padding (x) | `md` 10, `lg` 12 |
| Card | 12 px padding (10 px top and bottom), 10 px between title and footer, min height 76 px |
| Lane | 4 px padding around a 32 px header, the card list and the add row; the list has 4 px inner padding (cards sit 8 px from the lane edge) and 8 px between cards |
| Table | 36 px header row, 48 px body rows, 16 px cell padding (x) |
| Menu | 4 px padding, 32 px items, 8 px item padding (x) |
| Dialog | 24 px padding, 16 px between sections, 8 px between footer buttons |
| Drawer | 52 px sticky header, 24 px body padding, 36 px property rows with a 96 px label column |

---

## 8. Shape and elevation

### 8.1 Radius

| Token | Value | Use |
|---|---|---|
| `rounded-xs` | 2 px | Blazes |
| `rounded-sm` | 4 px | Checkboxes |
| `rounded-md` | 6 px | Buttons, inputs, badges, menu items, segments, tooltips |
| `rounded-lg` | 8 px | Cards, tables, segmented-control track |
| `rounded-xl` | 10 px | Menus, popovers, toasts |
| `rounded-2xl` | 12 px | Dialogs, auth card |
| `rounded-3xl` | 16 px | Board lanes |
| `rounded-4xl` | 20 px | Trailhead panel |
| `rounded-full` | — | Avatars, the Live dot |

**Concentric rule.** When one rounded surface sits inside another with 8 px or less inset, outer radius = inner radius + inset: menu 10 = item 6 + 4, lane 16 = card 8 + 8, segmented track 8 = segment 6 + 2. The drawer is flush with the window edge and has no radius.

### 8.2 Borders and shadows

- Surfaces at rest use 1 px borders and no shadow.
- `shadow-overlay` for things that float (menus, popovers, dialogs, drawer, toasts):
  light `0 0 0 1px ink/7%, 0 2px 4px -1px ink/6%, 0 12px 32px -4px ink/16%`;
  dark `0 0 0 1px line, inset 0 1px 0 white/5%, 0 16px 40px -8px black/60%`.
- `shadow-lift` for the drag overlay only:
  light `0 2px 4px ink/8%, 0 16px 32px -8px ink/28%`; dark `0 0 0 1px line, 0 16px 32px -8px black/70%`.

### 8.3 Layers

| Layer | z-index |
|---|---|
| Card internals (menu button above the stretched link) | 1 |
| Sticky headers and footers inside scroll areas | 10 |
| Drag overlay | dnd-kit default |
| Menus, dialogs, drawer, tooltips | Radix portals (stack in open order) |
| Toasts | sonner default (top) |

---

## 9. Motion

Motion values come from the emil-design-eng skill. Review every animation against `.agents/skills/review-animations/STANDARDS.md` before the change is done.

### 9.1 Tokens

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Enter, exit, press, feedback |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Things that move across the screen |
| `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Drawer and sheets |
| `ease` (CSS keyword) | — | Color, background and border changes on hover |

Override Tailwind's `--ease-out` and `--ease-in-out` with these curves, and remove `--ease-in` (`initial`), so a weak or `ease-in` curve cannot be used by accident.

### 9.2 Choreography

| Moment | How often | Duration | Easing | Animated | Reduced motion |
|---|---|---|---|---|---|
| Hover color, background, border | Many | 120 ms | `ease` | Those properties only | Same |
| Button and card press | Many | 120 ms | `--ease-out` | `scale(0.97)` buttons, `scale(0.98)` cards | Off |
| Tooltip | Many | 150 ms; 0 ms for the next tooltip while one is open | `--ease-out` | Opacity, `scale(0.97 → 1)` from the trigger side | Opacity |
| Menu, select, popover | Tens | 160 ms in, 120 ms out | `--ease-out` | Opacity, `scale(0.96 → 1)` from the Radix transform origin | Opacity |
| Dialog | Occasional | 200 ms in, 150 ms out | `--ease-out` | Opacity, `scale(0.96 → 1)`, centered | Opacity |
| Drawer and sheets | Occasional | 260 ms in, 200 ms out | `--ease-drawer` in, `--ease-out` out | `translateX` | Opacity |
| Toast | Occasional | sonner default | sonner default | sonner default | sonner default |
| Drag pickup | Tens | 120 ms | `--ease-out` | Overlay `scale(1.02) rotate(1deg)`, `shadow-lift` | Shadow only |
| Pointer drop | Tens | 180 ms | `--ease-out` | dnd-kit drop animation | None |
| Keyboard drop, keyboard menu open | Any | 0 | — | Nothing. Never animate keyboard-initiated actions. | — |
| Remote card move (12.2) | Occasional | 240 ms | `--ease-in-out` | FLIP `transform` | None |
| Remote card arrival | Occasional | 200 ms | `--ease-out` | Opacity, `scale(0.98 → 1)` | None |
| Teammate glow | Occasional | 2 s total: 150 ms in, hold, 600 ms out | `--ease-out` | Opacity of a `::after` ring | Static ring for 2 s |
| Live dot, first connect | Once per session | 2 s, one cycle | CSS keyword `ease-in-out` (a gentle curve, not the token) | Opacity 1 → 0.4 → 1 | None |
| Subtask check | Tens | 150 ms | `--ease-out` | Check stroke draw | Instant |
| Skeleton shimmer | While loading | 1.6 s loop | `linear` | `transform` of a gradient `::after` | Static block |
| Spinner | While loading | 700 ms loop | `linear` | `rotate` | Keeps turning (it is essential feedback) |
| Filters, tabs, view switch, theme switch, counts, route changes | Many | 0 | — | Nothing | — |

### 9.3 Rules

1. Animate only `transform` and `opacity`. Hover colors are the one exception. Never `transition: all`.
2. Use CSS transitions for anything that can be interrupted. Keyframes only for loops and the glow.
3. Never start from `scale(0)`.
4. Exits are faster than entrances.
5. Use Tailwind's `hover:` variant only. Tailwind v4 already wraps it in `@media (hover: hover)`, so touch taps do not trigger hover states. Never write raw `:hover` CSS.
6. Under `prefers-reduced-motion: reduce`, remove movement and keep short opacity changes, per moment, as the table above says. Each component implements it with `motion-reduce:` variants. There is no global kill switch (section 16 explains why).

---

## 10. Interaction states

### 10.1 Focus

- One focus ring for everything: `outline: 2px solid var(--ring); outline-offset: 2px;` on `:focus-visible`.
- Inside scroll containers, table rows and sidebar rows, use `outline-offset: -2px` so the ring is not clipped.
- Scroll containers that hold focusable items (lane card lists, sidebar, drawer body) keep at least 4 px of padding, so focus rings fit.
- Never remove a focus style without replacing it.

### 10.2 State table

| Element | Rest | Hover (fine pointer) | Pressed | Selected / open | Disabled |
|---|---|---|---|---|---|
| Primary button | `primary` bg, `primary-foreground` text | `primary-hover` | `scale(0.97)` | — | 50 % opacity |
| Outline button | `surface`, 1 px `line-strong`, `ink` | `fill-hover` | `scale(0.97)` | — | 50 % opacity |
| Ghost button | Transparent, `ink-muted` icon or `ink` text | `fill-hover`, `ink` | `scale(0.97)` | `fill-selected` while its menu is open | 50 % opacity |
| Danger ghost button | Transparent, `danger` text | `danger-subtle` | `scale(0.97)` | — | 50 % opacity |
| Destructive button | `danger` bg, `danger-foreground` | `danger-hover` | `scale(0.97)` | — | 50 % opacity |
| Input, textarea | `surface`, 1 px `line-strong` | Border `ink-muted` | — | — | `lane` bg, `ink-faint` text |
| Invalid input | Border `danger`, `aria-invalid` | Same | — | — | — |
| Inline select (drawer properties, role cell) | No border, value + chevron | `fill-hover` | — | `fill-selected` while open | `ink-muted` value (it still carries information) + 12 px `Lock` icon in place of the chevron |
| Checkbox | 16 px, 1 px `line-strong`, `rounded-sm` | Border `ink-muted` | — | `primary` fill, `primary-foreground` check | 50 % opacity |
| Nav row | Transparent, `ink` text, `ink-muted` icon | `fill-hover` | — | `fill-selected`, `ink` icon. No weight change, no accent bar. | — |
| Table row (link) | `surface` | `fill-hover` | — | — | — |
| Menu item | Transparent | `fill-hover` (keyboard highlight looks the same) | — | Check icon on the selected option | `ink-faint` |
| Segmented control | `lane` track, `ink-muted` text | `ink` text | — | `surface` segment, 1 px `line` ring, `ink` text | — |
| Task card | `surface`, 1 px `line` | Border `line-strong` | `scale(0.98)` (pointer only) | Drawer open for it: `ink-muted` 2 px edge (border + 1 px ring), `ink` 3 % fill | Pending create: 60 % opacity, inert |
| Lane | `lane` | — | — | Drop target: `primary` 7 % tint, 1 px `primary` 45 % inset ring | — |

Loading buttons keep their width: the label turns transparent and the spinner centers over it. Set `aria-busy="true"` and disable the button.

### 10.3 Small things

- `::selection`: `primary` at 22 % (ink stays 11.9:1).
- `caret-color: var(--primary)` on inputs and textareas.
- Scrollbars on lane card lists, the board area (horizontal), the sidebar and the drawer body: `scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent;`.
- Lane card lists use `scrollbar-gutter: stable`, so cards do not change width when a lane starts to scroll, and `overscroll-behavior: contain`, so a lane never scrolls or bounces the page.
- `color-scheme: light` on `html`, `color-scheme: dark` on `.dark`, so native controls and scrollbars match.

---

## 11. Components

Every shadcn primitive is restyled once in `setup-foundation` against this section. Later changes add primitives through the shadcn CLI and restyle them the same way.

| Component | Spec |
|---|---|
| **Button** | Variants: `default` (pine), `outline`, `secondary` (`fill-selected`), `ghost`, `destructive`, `danger-ghost`, `link`. Sizes `sm` / `md` / `lg` and `icon-sm` (28) / `icon` (32). Text `body` 600. |
| **Input** | `md` or `lg` height, `rounded-md`, `line-strong` border, `ink-muted` placeholder. Label above (`small` 600, 6 px gap). Help or error text below (`small`, 6 px gap); errors are `danger` with a 14 px `CircleAlert` icon and are linked through `aria-describedby`. |
| **Select** | Trigger like an input, with a 16 px `ChevronDown` in `ink-muted`. Content is a menu. Options with a blaze or an avatar show it 8 px before the label. |
| **Checkbox** | 16 px, `rounded-sm`. The check draws in 150 ms. |
| **Badge** | 20 px high, `rounded-md`, `caption` 600, 6 px padding (x). Neutral: `fill-selected` bg, `ink-muted` text. Owner: `primary-subtle` bg, `primary` text. Status: a 3 × 10 px blaze, 6 px gap, `ink` text, neutral bg. |
| **Blaze** | 4 × 12 px (3 × 10 px inside badges and menus), `rounded-xs`, status or identity color. Always next to a text label; color is never the only signal. |
| **Avatar** | 20, 24, 28, 32 or 48 px circle. Image avatars have a 1 px `ink` 8 % inner ring. Initials: up to 2 letters, `caption` 600 (scaled for 48 px), identity palette. Unassigned: 1 px dashed `line-strong` circle. |
| **Segmented control** | `lane` track, 2 px padding, `rounded-lg`. Segments 28 px, `small` text, `rounded-md`. Instant switch, no sliding indicator. |
| **Tooltip** | Inverse: `ink` bg, `canvas` text, `small`, 4 / 8 px padding, `rounded-md`, max width 240 px, 6 px from the trigger, 400 ms delay for the first one. |
| **Menu** | `raised`, `rounded-xl`, `shadow-overlay`, 4 px padding, min width 200 px. Items 32 px, `body`, 16 px icon in `ink-muted`. Destructive items use `danger` text and icon. Separators: 1 px `line`, 4 px margin. |
| **Dialog** | `raised`, `rounded-2xl`, `shadow-overlay`, `scrim` backdrop. Title `heading`, description `body` `ink-muted`. Footer right-aligned, primary button last. Confirm dialogs: 400 px, focus starts on Cancel (PRD 17.2). |
| **Drawer** | `raised`, 480 px, 1 px `line` left border, `shadow-overlay`, `scrim-soft` backdrop so the board stays readable. Sticky 52 px header (close on the left, actions on the right). Sticky footer with a 1 px `line` top border when it has actions. |
| **Toast** | `raised`, 1 px `line`, `shadow-overlay`, `rounded-xl`, max width 360 px, `body` text, 16 px icon (success: pine `CircleCheck`; error: danger `CircleAlert`; info: `ink-muted` `Info`). Actions ("Undo", "Retry") are ghost buttons with `primary` text. No colored backgrounds. Bottom right, 16 px from the edges; bottom center under 768 px. |
| **Task card** | See section 12.1. |
| **Table** | `surface`, 1 px `line` border, `rounded-lg`. Header row 36 px, `caption`, `ink-muted`, sentence case. Body rows 48 px with 1 px `line` dividers. One table style for members and the task list. |
| **Empty state** | Two variants. Inline: a left-aligned block with a 20 px icon in `ink-muted`, a `heading` title, one `body` sentence in `ink-muted` and an optional action. First run (projects page): the inline block, then a row of 3 dashed `line-strong` ghost cards at the real card size with 2 faint `lane` bars each, `aria-hidden`. It shows where the work will appear. |
| **Notice** | Inline note: 16 px icon + `small` text. Info notes use `ink-muted`. Caution notes (conflict, preview banner) use `caution-subtle` bg, `ink` text and a `status-progress` icon. |
| **Skeleton** | `lane` blocks with the radius of the real content, shimmer from a translating gradient `::after`. Same size as the content (PERF-30). Appears after 200 ms (PRD 17.2). |
| **Spinner** | 16 px, 1.5 px stroke ring with a 90° gap, `currentColor`, 700 ms rotation. |

---

## 12. Signature moments

### 12.1 The board

- **Lanes are wells.** Each lane is a `lane` surface, `rounded-3xl`, 8 px padding. White cards sit on it. The page around it is `canvas`. This is the familiar Kanban structure, made crisp.
- **Lanes scroll on their own.** Each lane is a full-height well that scrolls only its own card list, like Trello, Linear and GitHub Projects: column lengths are very uneven, and scrolling a long Done must not push the short, active columns out of view. The header never scrolls. The board area scrolls only sideways. When a lane has more cards above or below its visible part, a soft 8 px edge shadow says so.
- **Lane header.** 32 px row: blaze, name (`body` 600), count (`body` 400, `ink-muted`, `tabular-nums`, min width 24 px). No colored top bar and no extra dot: one blaze says it once.
- **Card anatomy.** Title (`body`, 2-line clamp, `overflow-wrap: anywhere`). Footer row: subtask progress on the left (14 px `ListChecks`, "2/5" in `caption` `tabular-nums`, a 32 × 2 px bar that turns pine at 100 %), and the 24 px assignee avatar on the right. The "more" button (`icon-sm` ghost) sits at the top right and shows on hover, on focus-within and always on touch.
- **Quick add.** "+ Add task" is a 32 px ghost row right after the last card; in a lane that scrolls, it stays pinned at the bottom, so it is always reachable. The input that replaces it has the shape of a blank card (same padding, radius and min height), so it reads as "a card being written".
- **Empty lane.** The empty-project text in Backlog sits inside a dashed `line-strong` slot where the first card will go (principle 3).
- **Drag.** The overlay lifts (`scale(1.02) rotate(1deg)`, `shadow-lift`). The card it came from becomes a dashed `line-strong` slot with its content hidden (`visibility: hidden`, so its size stays). The target lane gets the drop tint. Nothing else moves during the drag (PERF-25).
- **Selected card.** While the drawer shows a task, its card keeps the neutral selected state, so the user keeps their place.

### 12.2 A teammate's change arrives

This is the product's signature: "changes from your team appear at once" must be seen, not just happen.

1. **Glide.** Cards that move because of a remote event animate from their old position with FLIP (240 ms, `--ease-in-out`, `transform` only). A card that changes column travels across the board as a clone in a flight layer above the lanes, because each lane clips its own scroll area; the real card waits hidden until the clone lands. A new card fades and scales in at its slot. Siblings slide to make room or close the gap. A card flies only when its old and new places are both in view; otherwise it appears in place.
2. **Glow.** The changed card shows a 2 px pine ring and a 6 % pine tint on a `::after` layer, and only that layer's opacity animates (150 ms in, hold, 600 ms out, 2 s total).
3. **Who.** For the same 2 seconds, the actor's 18 px avatar sits on the card's top-right corner with a 2 px `surface` ring. Sighted users get the same information as the screen-reader announcement ("rafi moved Fix login to Done").

The user's own changes never glide or glow: they already know where the card went. FLIP is skipped during a drag, while the tab is hidden, under reduced motion, and when more than 10 cards would move at once (those changes apply instantly). Because FLIP applies the inverse transform before paint, remote moves add no Cumulative Layout Shift (Layout Instability spec: a node shifts only when both its visual and its transform-indifferent position change in one frame).

### 12.3 The trailhead (auth pages, from `auth-recovery-demo`)

From 1024 px, the auth layout has two columns. Left: the wordmark at the top left and the form card centered in the column (slightly above the middle). Right: the brand field panel, inset 12 px from the window edges, `rounded-4xl`, with the composition from 3.4.

- The panel is an `<aside aria-label="About Project Camp">`. The headline and sentence are readable text. The miniature board is `aria-hidden="true"` and has no focusable elements.
- It is static HTML and CSS: no JavaScript, no images, so `/login` keeps its budget. Under 1024 px it is `display: none`, so the mobile Lighthouse run never renders it.
- **One orchestrated moment, once per page load:** 700 ms after load, the top card of In progress lifts, glides to the top of Done (520 ms, `--ease-in-out`) while the cards around it shift by one slot, then the teammate glow and actor avatar play (12.2). The counts change when the card lands. Pure CSS (`animation-delay`, `animation-fill-mode: both`), `transform` and `opacity` only. Under reduced motion the panel shows the end state with no animation.

Before `auth-recovery-demo`, the auth pages show the form card alone, centered on `canvas`.

### 12.4 First run

A new user lands on an empty projects page. It shows the inline empty state ("No projects yet") and, under it, three dashed ghost cards in the grid positions. One screen teaches the layout and gives one action.

---

## 13. Content and microcopy

`PRD-frontend.md` section 17 owns the words and section 17.3 the copy rules. This document adds the typographic rules in 5.3: one-character ellipsis, sentence case, no middle-dot meta, `tabular-nums` for changing numbers. Brand copy is in 3.3 and 3.4.

---

## 14. Accessibility floor

| Area | Rule |
|---|---|
| Text contrast | 4.5:1, large text 3:1 (the pairs in section 4.3 are verified by script) |
| Non-text contrast | 3:1 for control boundaries (`line-strong`), meaningful icons, blazes and the focus ring |
| Focus | Visible on every focusable element (10.1) |
| Target size | 24 × 24 px minimum (WCAG 2.5.8); 40 × 40 px on coarse pointers |
| Color | Never the only signal: every blaze and dot has a text label |
| Motion | Reduced motion respected (9.3); nothing flashes |
| Zoom and reflow | Usable at 200 % zoom and at 320 px width with no page-level horizontal scroll (the board scrolls inside its own area) |
| Decorative content | `aria-hidden="true"`: logomark next to the wordmark, mini board, ghost cards, blazes next to their labels |
| Live updates | One polite live region on the board (NFR-10) |

---

## 15. Design QA checklist (every UI change)

Run it before marking the verification group done, and attach the screenshots to the PR.

1. **Tokens.** No raw colors, sizes or easings in the diff (`rg "#[0-9a-fA-F]{3,6}|oklch\(|cubic-bezier|text-\[|font-medium|font-bold"` in `src/` finds none outside `globals.css` and the brand image routes).
2. **Widths.** 375, 768, 1280 and 1440 px. No page-level horizontal scroll. Until `responsive-layout` lands, the shell does not fit a phone; at 375 px, check only that the change's own content reflows (no fixed widths).
3. **Themes.** Light, and dark once `theme-dark-mode` is applied.
4. **States.** Loading (with a slow network), empty, error, forbidden, and the selected, disabled and pending states the change adds.
5. **Content stress.** A 250-character title with no spaces, a 100-character project name, a long username, 0, 1 and 100 items.
6. **Keyboard.** Every action with the keyboard alone; visible focus; logical order; Escape closes overlays and returns focus.
7. **Motion.** Reduced motion on and off; review against `review-animations/STANDARDS.md`; check new animations at 4× slower speed in DevTools.
8. **Zoom.** 200 % browser zoom.
9. **Contrast.** `pnpm check:contrast` passes; any new pair is added to the script.
10. **Screenshots.** Before and after at 1440 px (and 375 px for layout changes) in the PR description.

---

## 16. Appendix: `globals.css` starter

`setup-foundation` writes this into `src/app/globals.css`. It is the exact token set from sections 4, 5, 8 and 9, verified with `pnpm check:contrast`. Alias tokens (`--ring`, `--status-done`, fills, scrims, elevation) are declared in both blocks, because a custom property that uses `var()` resolves where it is declared: a nested `.dark` subtree (the trailhead's miniature board) would otherwise keep the light values.

```css
@import "tailwindcss";
@import "tw-animate-css";

@custom-variant dark (&:where(.dark, .dark *));

/* 1. Remove Tailwind defaults that bypass the system. */
@theme {
  --color-*: initial;
  --font-weight-*: initial;
  --text-*: initial;
  --ease-in: initial;

  --font-weight-normal: 400;
  --font-weight-semibold: 600;

  --text-caption: 0.75rem;
  --text-caption--line-height: 1rem;
  --text-caption--letter-spacing: 0.01em;
  --text-small: 0.8125rem;
  --text-small--line-height: 1.125rem;
  --text-body: 0.875rem;
  --text-body--line-height: 1.25rem;
  --text-heading: 1rem;
  --text-heading--line-height: 1.5rem;
  --text-heading--letter-spacing: -0.005em;
  --text-title: 1.25rem;
  --text-title--line-height: 1.75rem;
  --text-title--letter-spacing: -0.012em;
  --text-display: 1.75rem;
  --text-display--line-height: 2.125rem;
  --text-display--letter-spacing: -0.02em;

  --radius-xs: 2px;
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-xl: 10px;
  --radius-2xl: 12px;
  --radius-3xl: 16px;
  --radius-4xl: 20px;

  --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --ease-in-out: cubic-bezier(0.77, 0, 0.175, 1);
  --ease-drawer: cubic-bezier(0.32, 0.72, 0, 1);
}

/* 2. Tokens. */
:root {
  /* Surfaces */
  --canvas: oklch(0.974 0.004 222);
  --lane: oklch(0.951 0.007 222);
  --surface: oklch(1 0 0);
  --raised: oklch(1 0 0);
  /* Lines */
  --line: oklch(0.912 0.008 222);
  --line-strong: oklch(0.6 0.016 222);
  /* Text */
  --ink: oklch(0.235 0.024 230);
  --ink-muted: oklch(0.485 0.022 230);
  --ink-faint: oklch(0.64 0.016 222);
  /* Neutral fills */
  --fill-hover: color-mix(in oklab, var(--ink) 5%, transparent);
  --fill-selected: color-mix(in oklab, var(--ink) 8%, transparent);
  /* Pine */
  --primary: oklch(0.475 0.083 168);
  --primary-hover: oklch(0.425 0.078 168);
  --primary-foreground: oklch(1 0 0);
  --primary-subtle: oklch(0.955 0.024 168);
  --ring: var(--primary);
  /* Danger and caution */
  --danger: oklch(0.535 0.17 29);
  --danger-hover: oklch(0.49 0.16 29);
  --danger-foreground: oklch(1 0 0);
  --danger-subtle: oklch(0.962 0.018 29);
  --caution-subtle: oklch(0.965 0.035 85);
  /* Status */
  --status-backlog: oklch(0.575 0.018 222);
  --status-todo: oklch(0.545 0.15 258);
  --status-progress: oklch(0.6 0.125 66);
  --status-done: var(--primary);
  /* Brand (constant across themes) and scrims */
  --brand-field: oklch(0.285 0.046 172);
  --brand-mark: oklch(0.475 0.083 168);
  --brand-mark-fg: oklch(1 0 0);
  --scrim: color-mix(in oklab, var(--ink) 32%, transparent);
  --scrim-soft: color-mix(in oklab, var(--ink) 12%, transparent);
  /* Elevation */
  --elevation-overlay: 0 0 0 1px color-mix(in oklab, var(--ink) 7%, transparent), 0 2px 4px -1px color-mix(in oklab, var(--ink) 6%, transparent), 0 12px 32px -4px color-mix(in oklab, var(--ink) 16%, transparent);
  --elevation-lift: 0 2px 4px color-mix(in oklab, var(--ink) 8%, transparent), 0 16px 32px -8px color-mix(in oklab, var(--ink) 28%, transparent);
  /* Identity palette */
  --id-clay-bg: oklch(0.915 0.042 38); --id-clay-fg: oklch(0.4 0.085 38); --id-clay-mark: oklch(0.6 0.12 38);
  --id-ochre-bg: oklch(0.915 0.042 82); --id-ochre-fg: oklch(0.4 0.085 82); --id-ochre-mark: oklch(0.6 0.12 82);
  --id-moss-bg: oklch(0.915 0.042 138); --id-moss-fg: oklch(0.4 0.085 138); --id-moss-mark: oklch(0.6 0.12 138);
  --id-lake-bg: oklch(0.915 0.042 212); --id-lake-fg: oklch(0.4 0.085 212); --id-lake-mark: oklch(0.6 0.12 212);
  --id-dusk-bg: oklch(0.915 0.042 268); --id-dusk-fg: oklch(0.4 0.085 268); --id-dusk-mark: oklch(0.6 0.12 268);
  --id-heather-bg: oklch(0.915 0.042 328); --id-heather-fg: oklch(0.4 0.085 328); --id-heather-mark: oklch(0.6 0.12 328);
}

.dark {
  --canvas: oklch(0.185 0.012 222);
  --lane: oklch(0.208 0.013 222);
  --surface: oklch(0.235 0.014 222);
  --raised: oklch(0.268 0.015 222);
  --line: oklch(0.315 0.015 222);
  --line-strong: oklch(0.56 0.018 222);
  --ink: oklch(0.935 0.008 222);
  --ink-muted: oklch(0.735 0.018 222);
  --ink-faint: oklch(0.56 0.015 222);
  --fill-hover: color-mix(in oklab, var(--ink) 6%, transparent);
  --fill-selected: color-mix(in oklab, var(--ink) 10%, transparent);
  --primary: oklch(0.72 0.105 168);
  --primary-hover: oklch(0.77 0.1 168);
  --primary-foreground: oklch(0.2 0.03 168);
  --primary-subtle: oklch(0.31 0.045 168);
  --danger: oklch(0.71 0.15 29);
  --danger-hover: oklch(0.76 0.14 29);
  --danger-foreground: oklch(0.2 0.03 29);
  --danger-subtle: oklch(0.3 0.05 29);
  --caution-subtle: oklch(0.31 0.045 80);
  --ring: var(--primary);
  --status-done: var(--primary);
  --status-backlog: oklch(0.66 0.018 222);
  --status-todo: oklch(0.7 0.13 258);
  --status-progress: oklch(0.78 0.125 72);
  --scrim: color-mix(in oklab, black 60%, transparent);
  --scrim-soft: color-mix(in oklab, black 40%, transparent);
  --elevation-overlay: 0 0 0 1px var(--line), inset 0 1px 0 color-mix(in oklab, white 5%, transparent), 0 16px 40px -8px color-mix(in oklab, black 60%, transparent);
  --elevation-lift: 0 0 0 1px var(--line), 0 16px 32px -8px color-mix(in oklab, black 70%, transparent);
  --id-clay-bg: oklch(0.37 0.06 38); --id-clay-fg: oklch(0.9 0.05 38); --id-clay-mark: oklch(0.7 0.11 38);
  --id-ochre-bg: oklch(0.37 0.06 82); --id-ochre-fg: oklch(0.9 0.05 82); --id-ochre-mark: oklch(0.7 0.11 82);
  --id-moss-bg: oklch(0.37 0.06 138); --id-moss-fg: oklch(0.9 0.05 138); --id-moss-mark: oklch(0.7 0.11 138);
  --id-lake-bg: oklch(0.37 0.06 212); --id-lake-fg: oklch(0.9 0.05 212); --id-lake-mark: oklch(0.7 0.11 212);
  --id-dusk-bg: oklch(0.37 0.06 268); --id-dusk-fg: oklch(0.9 0.05 268); --id-dusk-mark: oklch(0.7 0.11 268);
  --id-heather-bg: oklch(0.37 0.06 328); --id-heather-fg: oklch(0.9 0.05 328); --id-heather-mark: oklch(0.7 0.11 328);
}

/* 3. Utilities and shadcn aliases. `inline` makes each utility read the
   variable on the element, so nested .dark subtrees work. */
@theme inline {
  --font-sans: var(--font-plex-sans), ui-sans-serif, system-ui, sans-serif;

  --color-canvas: var(--canvas);
  --color-lane: var(--lane);
  --color-surface: var(--surface);
  --color-raised: var(--raised);
  --color-line: var(--line);
  --color-line-strong: var(--line-strong);
  --color-ink: var(--ink);
  --color-ink-muted: var(--ink-muted);
  --color-ink-faint: var(--ink-faint);
  --color-fill-hover: var(--fill-hover);
  --color-fill-selected: var(--fill-selected);
  --color-primary: var(--primary);
  --color-primary-hover: var(--primary-hover);
  --color-primary-foreground: var(--primary-foreground);
  --color-primary-subtle: var(--primary-subtle);
  --color-danger: var(--danger);
  --color-danger-hover: var(--danger-hover);
  --color-danger-foreground: var(--danger-foreground);
  --color-danger-subtle: var(--danger-subtle);
  --color-caution-subtle: var(--caution-subtle);
  --color-status-backlog: var(--status-backlog);
  --color-status-todo: var(--status-todo);
  --color-status-progress: var(--status-progress);
  --color-status-done: var(--status-done);
  --color-brand-field: var(--brand-field);
  --color-brand-mark: var(--brand-mark);
  --color-brand-mark-fg: var(--brand-mark-fg);
  --color-scrim: var(--scrim);
  --color-scrim-soft: var(--scrim-soft);

  /* shadcn/ui names. `accent` is the neutral hover surface, not pine. */
  --color-background: var(--canvas);
  --color-foreground: var(--ink);
  --color-card: var(--surface);
  --color-card-foreground: var(--ink);
  --color-popover: var(--raised);
  --color-popover-foreground: var(--ink);
  --color-secondary: var(--fill-selected);
  --color-secondary-foreground: var(--ink);
  --color-muted: var(--lane);
  --color-muted-foreground: var(--ink-muted);
  --color-accent: var(--fill-hover);
  --color-accent-foreground: var(--ink);
  --color-destructive: var(--danger);
  --color-border: var(--line);
  --color-input: var(--line-strong);
  --color-ring: var(--ring);

  --shadow-overlay: var(--elevation-overlay);
  --shadow-lift: var(--elevation-lift);
}

/* 4. Base. */
@layer base {
  html {
    font-family: var(--font-sans);
    font-synthesis: none;
    -webkit-font-smoothing: antialiased;
    color-scheme: light;
  }
  .dark { color-scheme: dark; }
  body {
    background: var(--canvas);
    color: var(--ink);
    font-size: var(--text-body);
    line-height: var(--text-body--line-height);
  }
  :focus-visible { outline: 2px solid var(--ring); outline-offset: 2px; }
  ::selection { background: color-mix(in oklab, var(--primary) 22%, transparent); }
  input, textarea { caret-color: var(--primary); }
  h1, h2, h3 { text-wrap: balance; }
  p { text-wrap: pretty; }
  .lucide { stroke-width: 1.5; }
  .lucide * { vector-effect: non-scaling-stroke; }
  @media (pointer: coarse) {
    input, textarea, select { font-size: max(16px, 1em); }
  }
}
```

**No global reduced-motion kill switch.** A rule like `* { animation-duration: 1ms !important }` would also stop the spinner and the opacity fades that reduced motion should keep, and an `!important` rule in the `base` layer cannot be overridden by utilities (for important declarations, earlier cascade layers win). Instead, each primitive gets its reduced-motion behavior from section 9.2 when it is restyled: under `motion-reduce:`, drop the zoom and slide classes and keep the fade. The design QA pass (section 15, item 7) checks it with DevTools emulation.

Avatars and project blazes read the identity tokens through CSS variables (`style={{ background: "var(--id-moss-bg)" }}`), so they are not Tailwind classes.

---

## 17. Change log

| Version | Date | Change |
|---|---|---|
| 1.0.0 | 2026-10-08 | First version. Replaces the "calm workspace" section of `setup-foundation/design.md`. OKLCH palette tinted to pine, verified contrast, `line-strong` for control boundaries, blaze shape language, logomark and brand assets, locked type scale and weights, icon stroke rule, fluid board lanes, motion choreography, state table, signature moments, QA checklist. |
| 1.0.1 | 2026-10-08 | Lanes scroll on their own (owner decision) instead of one board-wide scroll: pinned lane headers, "+ Add task" pinned in long lanes, edge shadows, and a flight layer for cards that change lanes. |
