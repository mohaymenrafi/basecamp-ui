# Project Camp design system: "Braun Instrument"

Version 2.1 (2026-12-11). It replaces "Trailhead" (PRD D-23).

How to use this document:

1. `src/app/globals.css` is the source of truth for every token value. This
   document explains the values and the rules for using them. If the two
   disagree, fix one of them in the same change.
2. `DESIGN.md` at the repository root is the short, machine-readable summary
   (tokens in its frontmatter). This document is the full reference.
3. Section numbers are stable. Code comments and OpenSpec changes cite them as
   "design system 7.2".
4. Reference renders live in `docs/design-system/`: `auth-login.png`,
   `auth-register.png`, `projects.jpg` and `logomark.png`. They are captures of
   the real app. If one disagrees with the text, the text wins.

---

## 1. Brief and point of view

Project Camp is a Kanban app for small teams. It is also a portfolio piece:
Upwork clients open it, log in to the demo and use it. It must look like
professional product software, not like a template.

The owner's words: "very standard, top notch professional", "not fancy",
"modern, sleek, yet easy to the eyes, like Apple". It must not look like stock
shadcn/ui with the usual input borders.

**Point of view: a well-made instrument.** The look comes from Dieter Rams'
work for Braun. The app is a warm grey housing. Work sits on white panels.
Controls are light keys that press in. Fields are shallow wells. One green
lamp means "live". The details carry the quality; nothing decorates.

**Owner steer (2026-12-09).** Controls stand out because they are lighter than
what is behind them, not because of shadows. Shadows stay faint (alpha 10 % or
less for drop shadows). Nothing looks dark or heavy.

## 2. Principles

1. **Quiet by default.** Grey housing, white panels, ink text. Color appears
   only where it means something: status, identity, live, danger.
2. **Lightness makes hierarchy.** Housing < lane < well < surface < raised
   (white). The more important or interactive a thing is, the lighter it is.
3. **Keys and wells.** A thing you press is a raised key. A thing you type into
   is a recessed well. A user can tell which is which without reading.
4. **One lamp.** Green (`signal`) means live, success and focus. Nothing else
   is green.
5. **Familiar patterns.** This is an Operate surface. Use the layouts people
   know from Linear, Trello and macOS. Brand shows in the details.
6. **Every state is designed.** Loading, empty, error, forbidden, pending and
   disabled all have a look (section 10).

---

## 3. Brand

### 3.1 Logomark

A graphite key (rounded square) with a light tent and one orange dot at the
top right, like the one colored key on a Braun calculator.

- Geometry: `src/components/brand/logo-paths.ts` (32 × 32 viewBox, tile radius
  9). The React mark (`logo.tsx`) and the generated images (`logo-image.tsx`)
  read the same paths, so they never drift.
- Colors: tile `brand-mark` (#1F1F1D), tent `brand-mark-fg` (#F1F0EC), dot
  `key-orange` (#E36927). The same in both themes.
- The door is an even-odd cut-out of the tent, not a painted shape.
- Decorative: it is `aria-hidden` next to the wordmark text.
- Reference render: `docs/design-system/logomark.png`.

### 3.2 Wordmark

The logomark (24 px) and "Project Camp" in `body` 600, `ink`, with an 8 px gap.
No custom lettering.

### 3.3 App icons and link preview

`src/app/icon.tsx`, `apple-icon.tsx` and `opengraph-image.tsx` render the mark
with `ImageResponse`, which cannot read CSS variables. They use `BRAND_HEX`
from `logo-paths.ts`. The iOS icon uses radius 0 (iOS rounds it).

### 3.4 Link preview composition

`opengraph-image.tsx`: a dark graphite field with the mark, the name, one
sentence and a miniature board in the dark-theme token values. The `DARK`
object in that file mirrors section 4.1. Update both together.

---

## 4. Color

### 4.1 Tokens

All values are OKLCH in `globals.css`. Hex values here are rounded, for
reading only.

| Token | Light | Dark | Use |
|---|---|---|---|
| `canvas` | #ECEBE8 | #141412 | The housing: app background, sidebar, topbar, auth page |
| `lane` | #F2F1EE | | Board lanes, disabled fields, skeletons |
| `surface` | #FBFBFA | #1E1D1B | Work panels: the main content panel |
| `raised` | #FFFFFF | | Keys, cards, dialogs, menus, the auth card |
| `well` | #F5F4F2 | | Text fields at rest |
| `line` | #E0E0DC | | Dividers, table rules |
| `line-strong` | #81807C | | Checkbox edges, dashed placeholders, 3:1 boundaries |
| `ink` | #1C1C1A | #ECEBE9 | Text, icons in active rows |
| `ink-muted` | #5C5B56 | | Secondary text, idle icons |
| `ink-faint` | #8D8C88 | | Placeholders, disabled text |
| `fill-hover` | ink 4 % | ink 6 % | Ghost hover |
| `fill-selected` | ink 7 % | ink 10 % | Ghost pressed and open |
| `primary` | #272624 | light key | The graphite key: one main action per view |
| `primary-hover` | #393835 | | |
| `primary-foreground` | #FAFAF9 | | Text on the graphite key |
| `signal` / `ring` | #458554 | #69C27E | The green lamp: live, success, focus ring |
| `signal-subtle` | #E1F5E4 | | Success backgrounds |
| `key-orange` | #E36927 | | The logomark dot only |
| `danger` | #BA362B | | Errors, destructive actions |
| `danger-subtle` | #FEEEEC | | Destructive menu item hover |
| `caution-subtle` | #FEF0D4 | | Preview banner, conflict notices |
| `status-backlog` | #81807C | | Status lamp |
| `status-todo` | #3A75AF | | Status lamp |
| `status-progress` | #BB731B | | Status lamp |
| `status-done` | = `signal` | | Status lamp |

Dark theme values exist for every token (see `.dark` in `globals.css`). The
theme switch ships with `theme-dark-mode`. In dark mode the primary key turns
light with a dark face.

### 4.2 Identity palette (avatars and project lamps)

Six hues: clay, ochre, moss, lake, dusk, heather. Each has `-bg` (avatar
background), `-fg` (initials) and `-mark` (project lamp). `src/lib/identity.ts`
picks one from the id, so a project or person always has the same color.

### 4.3 Verified contrast (WCAG 2.2 AA)

`pnpm check:contrast` (`scripts/check-contrast.mjs`) checks text tokens on
`canvas`, `lane`, `surface` and `raised` at 4.5:1, and `line-strong`, `ring`
and the status lamps at 3:1, in both themes. Add every new pair to the
script.

### 4.4 Rules

1. **The One Lamp Rule.** `signal` green means live, success or focus. Never
   use it for decoration or for a plain button.
2. **One graphite key per view.** The `default` button is for the main action.
   Everything else is a light key or a ghost button.
3. Orange appears only in the logomark.
4. Status and identity colors appear only as small lamps (round dots) next to
   a text label. Color is never the only signal.
5. No gradients, no tinted glass, no colored page backgrounds.

---

## 5. Typography

### 5.1 Family and weights

The platform face: `-apple-system, BlinkMacSystemFont, "SF Pro Text",
"Segoe UI Variable Text", "Segoe UI", system-ui, "Helvetica Neue",
sans-serif`. SF Pro on Apple devices, Segoe UI on Windows. No web font is
downloaded, so text renders at once with no layout shift.

- Two weights only: 400 and 600 (`--font-weight-*: initial` in `@theme`).
  Do not use `font-medium` or `font-bold`.
- `font-synthesis: none` and `-webkit-font-smoothing: antialiased` on `html`.

### 5.2 Scale

| Token (`text-*`) | Size / line height | Tracking | Use |
|---|---|---|---|
| `caption` | 12 / 16 | +0.01em | Meta, timestamps, counts, badges, section labels |
| `small` | 13 / 18 | 0 | Secondary text, field labels, help and error text, tooltips |
| `body` | 14 / 20 | 0 | Default UI text, inputs, cards, menu items |
| `heading` | 16 / 24 | −0.005em | Section, dialog and empty-state titles |
| `title` | 20 / 28 | −0.012em | Page titles, drawer task title |
| `display` | 28 / 34 | −0.02em | Auth headings, brand headline |
| `hero` | 40 / 46 | −0.025em | The landing page headline from 768 px (below it, `display`) |

Hierarchy comes from size and color (`ink` versus `ink-muted`), never from a
third weight.

### 5.3 Rules

1. Never change font weight to show state. Show selection with fills.
2. Numbers that change use `tabular-nums` (counts, "2/5", pagination).
3. Headings: `text-wrap: balance`. Paragraphs: `text-wrap: pretty`. User text
   that can be one long word: `overflow-wrap: anywhere`.
4. Single-line names `truncate` and show the full text in a tooltip only when
   cut off. Card titles clamp to 2 lines.
5. Paragraphs stay under 72ch.
6. The ellipsis is one character: `…`.
7. No middle-dot meta strings ("A · B · C") in the UI, except document titles.
8. Sentence case everywhere. No all-caps labels and no eyebrow labels.

---

## 6. Iconography

- `lucide-react`, one import per icon.
- Sizes: 16 px in controls, navigation and menus; 14 px next to `caption`;
  20 px in empty states; 24 px for status icons in auth cards.
- One stroke weight: `.lucide { stroke-width: 1.5 }` with
  `vector-effect: non-scaling-stroke` (in `globals.css`).
- `currentColor`. Idle icons `ink-muted`; icons in an active or hovered row
  `ink`.
- Icon to label gap: 6 px in `sm` and `md` controls, 8 px in `lg` controls and
  navigation rows.
- An icon-only button needs `aria-label`.

---

## 7. Space, layout and density

### 7.1 Grid

A 4 px grid. Common steps: 4, 6, 8, 12, 16, 20, 24, 32, 48.

### 7.2 Shell

The housing holds the sidebar and topbar with no borders. The page content
sits in one white panel.

| Part | Value |
|---|---|
| Topbar | 52 px high, on `canvas`, no border. Wordmark cell 20 px left padding. |
| Sidebar | 248 px wide, on `canvas`, no border, 12 px inner padding |
| Content panel | `surface`, `rounded-3xl` (18 px), `shadow-panel`, 8 px from the right and bottom window edges; it scrolls on its own |
| Page gutter | 24 px inside the panel (16 px under 768 px) |
| Height | `body` is a `100dvh` flex column; the shell is `flex-1 min-h-0`, so the preview banner never adds a page scroll |

Until `responsive-layout` lands, the shell does not fit a phone.

### 7.3 Content widths

| Page | Width |
|---|---|
| Projects grid | Max 1200 px. 1 / 2 / 3 columns at < 768 / 768–1023 / ≥ 1024 px |
| Members and list tables | Max 1200 px |
| Settings and account | Max 640 px column |
| Board | `repeat(4, minmax(232px, 1fr))`, 12 px gaps, max 1412 px; the board area scrolls sideways, the page never does |
| Drawer | 480 px; full width under 768 px |
| Dialogs | 440 px for forms, 400 px for confirmations |
| Auth | Form card 400 px, centered on the housing |

### 7.4 Control heights

| Size | Height | Use |
|---|---|---|
| `sm` | 28 px | Dense rows, table actions, drawer header icons |
| `md` (default) | 36 px | Buttons, inputs and selects in the app |
| `lg` | 40 px | Auth forms, first-run call to action |

On coarse pointers `md` grows to 40 px, and form text is at least 16 px so
iOS Safari does not zoom on focus.

### 7.5 Component spacing

| Component | Spacing |
|---|---|
| Button padding (x) | `sm` 8, `md` 14, `lg` 18 (2 px less on the side with an icon) |
| Input padding (x) | 12 |
| Project card | 16 px padding |
| Lane | 8 px padding, 8 px between cards |
| Table | 36 px header row, 48 px body rows, 16 px cell padding (x) |
| Menu | 4 px padding, 32 px items, 8 px item padding (x) |
| Dialog | 24 px padding, 16 px between sections, 8 px between footer buttons |
| Auth card | 24 px padding, 32 px from 768 px |

---

## 8. Shape and elevation

### 8.1 Radius

| Token | Value | Use |
|---|---|---|
| `rounded-sm` | 5 px | Checkboxes |
| `rounded-md` | 8 px | Menu and select items, tooltips |
| `rounded-lg` | 10 px | Buttons, inputs, selects, sidebar rows |
| `rounded-xl` | 12 px | Menus, popovers, toasts, task cards |
| `rounded-2xl` | 14 px | Project cards, dialogs |
| `rounded-3xl` | 18 px | Content panel, auth card, board lanes |
| `rounded-4xl` | 22 px | Large brand surfaces |
| `rounded-full` | | Avatars, badges, lamps |

**Concentric rule.** When one rounded surface sits inside another with 8 px
or less inset, outer radius = inner radius + inset (menu 12 = item 8 + 4).

### 8.2 Elevation

Depth comes first from lightness (section 2.2). Shadows only confirm it. All
drop-shadow alphas stay at 10 % or less, except overlays and the drag lift.

| Utility | Light value (summary) | Use |
|---|---|---|
| `shadow-key` | 1 px hairline ink 9 %, 1 px drop ink 6 %, white top highlight | Light keys: outline and secondary buttons, select triggers, the active sidebar row |
| `shadow-key-pressed` | hairline ink 10 %, inner 1 px shade ink 6 % | A light key while pressed or its menu is open |
| `shadow-primary` | hairline ink 80 %, 1 px drop ink 10 %, faint top highlight | The graphite key |
| `shadow-well` | inner hairline ink 15 %, inner 1 px shade ink 4 % | Text fields at rest |
| `shadow-card` | hairline ink 6 %, 1 px drop ink 5 % | Cards on a panel |
| `shadow-panel` | hairline ink 5 %, 1 px 3 px drop ink 5 % | The content panel, the auth card |
| `shadow-overlay` | hairline ink 7 %, soft 12 px 32 px drop ink 14 % | Menus, popovers, dialogs, drawer, toasts |
| `shadow-lift` | 16 px 32 px drop ink 20 % | The drag overlay only |

Exact values are in `globals.css` (`--elevation-*`).

### 8.3 Layers

| Layer | z-index |
|---|---|
| Card internals (menu button above the stretched link) | 1 |
| Sticky headers and footers inside scroll areas | 10 |
| Menus, dialogs, drawer, tooltips | Radix portals |
| Toasts | sonner default |

---

## 9. Motion

### 9.1 Tokens

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(0.23, 1, 0.32, 1)` | Enter, exit, press, feedback |
| `--ease-in-out` | `cubic-bezier(0.77, 0, 0.175, 1)` | Things that move across the screen |
| `--ease-drawer` | `cubic-bezier(0.32, 0.72, 0, 1)` | Drawer and sheets |
| `ease` | | Color, background and shadow changes on hover |

`--ease-in` is removed, so a weak curve cannot be used by accident.

### 9.2 Choreography

| Moment | Duration | Easing | Animated | Reduced motion |
|---|---|---|---|---|
| Hover color, background, shadow | 120 ms | `ease` | Those properties | Same |
| Key press | 120 ms | `--ease-out` | `translateY(1px)` and the shadow change | Shadow only |
| Card press | 120 ms | `--ease-out` | `translateY(1px)` | Off |
| Field focus | 120 ms | `ease` | Well to white, green ring | Same |
| Tooltip | 150 ms | `--ease-out` | Opacity, `scale(0.97 → 1)` | Opacity |
| Menu, select, popover | 160 ms in, 120 ms out | `--ease-out` | Opacity, `scale(0.96 → 1)` from the origin | Opacity |
| Dialog | 200 ms in, 150 ms out | `--ease-out` | Opacity, `scale(0.96 → 1)` | Opacity |
| Drawer and sheets | 260 ms in, 200 ms out | `--ease-drawer` in, `--ease-out` out | `translateX` | Opacity |
| Drag pickup | 120 ms | `--ease-out` | `scale(1.02) rotate(1deg)`, `shadow-lift` | Shadow only |
| Remote card move (12.2) | 240 ms | `--ease-in-out` | FLIP `transform` | None |
| Teammate glow | 2 s total | `--ease-out` | Opacity of a `::after` ring | Static ring for 2 s |
| Live lamp, first connect | 2 s, once | `ease-in-out` | One breath: opacity 1 → 0.4 → 1 | None |
| Skeleton shimmer | 1.6 s loop | `linear` | `transform` of a gradient | Static |
| Landing hero entrance (once per load) | 600 ms, 60 ms stagger | `--ease-out` | Opacity, `translateY(12px → 0)` (24 px for the board) | Opacity |
| Landing scroll reveal | Scroll-linked: `cover 0%` to `cover 25%` of the view | `--ease-out` | Opacity, `translateY(24px → 0)` | Opacity |
| Keyboard actions, filters, tabs, route changes | 0 | | Nothing | |

### 9.3 Rules

1. Animate only `transform`, `opacity`, colors and `box-shadow`. Never
   `transition: all`.
2. CSS transitions for anything that can be interrupted; keyframes only for
   loops and the glow.
3. Never start from `scale(0)`. Exits are faster than entrances.
4. Use Tailwind's `hover:` variant only (it is wrapped in `@media (hover: hover)`).
5. Reduced motion is handled per component with `motion-reduce:` variants.

---

## 10. Interaction states

### 10.1 Focus

- Buttons, links and rows: `outline: 2px solid var(--ring); outline-offset: 2px`
  on `:focus-visible` (global rule).
- Inside scroll containers and rows: `outline-offset: -2px`.
- Text fields replace the outline: the well turns `raised` (white) and gets a
  1 px inner `ring` edge plus a 3 px `ring` 20 % halo.
- Never remove a focus style without replacing it.

### 10.2 State table

| Element | Rest | Hover | Pressed | Open / selected | Disabled |
|---|---|---|---|---|---|
| Primary (graphite) key | `primary`, `shadow-primary`, light text | `primary-hover` | 1 px down, no shadow | | 50 % opacity |
| Light key (outline, secondary) | `raised`, `shadow-key`, `ink` | 3 % ink tint | 1 px down, `shadow-key-pressed` | `shadow-key-pressed` while its menu is open | 50 % opacity |
| Ghost button | Transparent | `fill-hover` | `fill-selected` | `fill-selected` | 50 % opacity |
| Destructive key | `danger`, `shadow-card` | `danger-hover` | 1 px down | | 50 % opacity |
| Text field | `well`, `shadow-well`, `ink-faint` placeholder | `raised` | | Focus: see 10.1 | `lane`, `ink-faint`, no hover |
| Invalid field | 1 px inner `danger` edge | Same | | Focus: `danger` halo | |
| Select trigger | A light key with a chevron | 3 % ink tint | | `shadow-key-pressed` | `lane`, no shadow |
| Checkbox | 16 px, `raised`, 1 px inner `line-strong` | Inner edge `ink-muted` | | Checked: graphite fill, light check | 50 % opacity |
| Sidebar row | Transparent, `ink` | `fill-hover` | | Current page: `raised` + `shadow-key` | |
| Menu item | Transparent | `fill-hover` | | Check on the selected option | `ink-faint` |
| Project card | `raised`, `shadow-card` | Slightly deeper shadow | 1 px down | | |

Loading buttons keep their width: the label turns transparent and a spinner
centers over it, with `aria-busy="true"`.

### 10.3 Small things

- `::selection`: `signal` at 24 %. `caret-color: var(--signal)`.
- Thin scrollbars, ink 22 % thumb, transparent track.
- Lane lists: `scrollbar-gutter: stable`, `overscroll-behavior: contain`.
- `color-scheme: light` on `html`, `dark` on `.dark`.

---

## 11. Components

| Component | Spec |
|---|---|
| **Button** | Variants: `default` (graphite key), `outline` and `secondary` (light keys), `ghost`, `destructive`, `danger-ghost`, `link`. Sizes `sm` / `md` / `lg`, `icon-sm` (28) and `icon` (36). `rounded-lg`, `body` 600. |
| **Input, textarea** | Recessed wells: `well`, `shadow-well`, `rounded-lg`, no border. `md` 36 px, `lg` 40 px. Label above (`small` 600, 6 px gap). Help or error text below; errors are `danger` with a 14 px `CircleAlert` and `aria-describedby`. |
| **Select** | The trigger is a light key with a 16 px `ChevronDown`. Content is a menu. |
| **Checkbox** | 16 px, 5 px radius, inner-edge outline; checked is graphite. |
| **Badge** | 20 px, `rounded-full`, `caption` 600, 8 px padding (x). Neutral: `fill-selected` bg, `ink-muted`. Status: an 8 px lamp + `ink` text. |
| **Lamp** (`blaze.tsx`) | A round dot: 10 px (8 px in badges and menus), status or identity color. Always next to a label. |
| **Avatar** | 20 to 48 px circle. Initials in the identity palette, `caption` 600. |
| **Tooltip** | Inverse: `ink` bg, `canvas` text, `small`, `rounded-md`, max 240 px. |
| **Menu** | `raised`, `rounded-xl`, `shadow-overlay`, 4 px padding, min 200 px. Items 32 px. |
| **Dialog** | `raised`, `rounded-2xl`, `shadow-overlay`, `scrim` backdrop. Footer right-aligned, primary key last. Confirm dialogs focus Cancel first. |
| **Drawer** | `raised`, 480 px, `shadow-overlay`, `scrim-soft` backdrop, sticky 52 px header. |
| **Toast** | `raised`, `rounded-xl`, `shadow-overlay`, 16 px icon (success: `signal` `CircleCheck`; error: `danger` `CircleAlert`). No colored backgrounds. |
| **Project card** | `raised`, `rounded-2xl`, `shadow-card`, 16 px padding. Lamp + name, two-line description, footer with role badge, member count and updated time. |
| **Table** | `raised`, `rounded-xl`, `shadow-card`. Header 36 px, `caption` `ink-muted`; rows 48 px with `line` dividers. |
| **Empty state** | Inline block: 20 px `ink-muted` icon, `heading` title, one `body` sentence, optional action. First run adds three dashed `line-strong` ghost cards. |
| **Notice** | 16 px icon + `small` text. Caution notes: `caution-subtle` bg. |
| **Skeleton** | `lane` blocks shaped like the content, shimmer, shown after 200 ms. |

---

## 12. Signature moments

### 12.1 The board

- **Lanes are wells.** Each lane is a `lane` surface, `rounded-3xl`, 8 px
  padding, inside the white content panel. Task cards are white keys
  (`raised`, `rounded-xl`, `shadow-card`).
- **Lanes scroll on their own.** The header never scrolls; the board area
  scrolls only sideways. A soft 8 px edge shade shows more cards above or
  below.
- **Lane header.** 32 px: status lamp, name (`body` 600), count (`ink-muted`,
  `tabular-nums`).
- **Card anatomy.** Title (2-line clamp). Footer: subtask progress (14 px
  `ListChecks`, "2/5", a 32 × 2 px bar that turns `signal` at 100 %) and the
  24 px assignee avatar. A "more" ghost button shows on hover, focus and
  touch.
- **Quick add.** "+ Add task" ghost row after the last card; the input that
  replaces it has the shape of a blank card.
- **Drag.** The overlay lifts (`scale(1.02) rotate(1deg)`, `shadow-lift`). The
  origin becomes a dashed `line-strong` slot. The target lane gets a `signal`
  7 % tint and a 1 px inner `signal` 45 % ring.
- **Selected card.** While the drawer shows a task, its card keeps a 2 px
  `ink-muted` edge.

### 12.2 A teammate's change arrives

1. **Glide.** Cards moved by a remote event animate with FLIP (240 ms,
   `--ease-in-out`). New cards fade and scale in.
2. **Glow.** The changed card shows a 2 px `signal` ring and a 6 % `signal`
   tint on a `::after` layer for 2 s.
3. **Who.** For the same 2 s, the actor's 18 px avatar sits on the card's top
   right corner.
4. **Lamp.** The topbar live lamp breathes once.

The user's own changes never glide or glow. FLIP is skipped during a drag,
while the tab is hidden, under reduced motion and when more than 10 cards
would move.

### 12.3 Auth pages

The form card (`raised`, `rounded-3xl`, `shadow-panel`) sits centered on the
housing, a little above the middle, with the wordmark at the top left. There
is no side panel. `auth-recovery-demo` adds the demo account box inside the
same layout, as a quiet `well`-colored note under the form.

### 12.4 First run

An empty projects page shows the inline empty state and three dashed ghost
cards in the grid positions: one screen teaches the layout and gives one
action.

---

## 13. Content and microcopy

`PRD-frontend.md` section 17 owns the words. This document adds the
typographic rules in 5.3.

---

## 14. Accessibility floor

| Area | Rule |
|---|---|
| Text contrast | 4.5:1, large text 3:1 (checked by `pnpm check:contrast`) |
| Non-text contrast | Control boundaries, meaningful icons, lamps and the focus ring are clearly visible; checkbox edges and dashed slots use `line-strong` (3:1) |
| Focus | Visible on every focusable element (10.1) |
| Target size | 24 × 24 px minimum; 40 × 40 px on coarse pointers |
| Color | Never the only signal: every lamp has a text label |
| Motion | Reduced motion respected (9.3); nothing flashes |
| Zoom and reflow | Usable at 200 % zoom and at 320 px width (after `responsive-layout`) |
| Decorative content | `aria-hidden="true"`: logomark next to the wordmark, ghost cards, lamps next to labels |
| Live updates | One polite live region on the board |

---

## 15. Design QA checklist (every UI change)

1. **Tokens.** No raw colors, sizes or easings in the diff outside
   `globals.css` and the brand image routes. No `font-medium` or `font-bold`.
2. **Keys and wells.** Pressable things are keys, typeable things are wells,
   and no shadow alpha goes above the values in 8.2.
3. **Widths.** 375, 768, 1280 and 1440 px. No page-level horizontal scroll.
4. **Themes.** Light, and dark once `theme-dark-mode` ships.
5. **States.** Loading, empty, error, forbidden, selected, disabled, pending.
6. **Content stress.** Long unbroken titles, long names, 0, 1 and 100 items.
7. **Keyboard.** Every action by keyboard; visible focus; Escape closes
   overlays and returns focus.
8. **Motion.** Reduced motion on and off.
9. **Contrast.** `pnpm check:contrast` passes; new pairs are added.
10. **Screenshots.** Before and after at 1440 px (and 375 px for layout
    changes) in the PR description.

---

## 16. Change log

| Version | Date | Change |
|---|---|---|
| 2.1 | 2026-12-11 | `hero` type size, the landing entrance and the scroll reveal (`landing-page`). |
| 2.0 | 2026-12-09 | "Braun Instrument" replaces "Trailhead" (PRD D-23): warm grey housing, white panels, light keys and wells, graphite primary key, green signal lamp, system font, redrawn logomark, round lamps instead of blazes. |
| 1.x | 2026-11 | "Trailhead" (retired). |
