# Design

## Context

`useUpdateTask` and `useDeleteTask` exist. The card is currently one link. Interactive elements must not be nested in a link.

## Goals / Non-Goals

**Goals:**
- A non-drag path for every status change (NFR-07).

**Non-Goals:**
- Bulk actions.

## Decisions

### 1. Card structure
The card becomes a `div` with `position: relative`. The link fills it through a stretched `::after` overlay. The "more" button sits above the overlay (`z-index`), so both are independent tab stops and there is no nested interaction. The drag listeners stay on the wrapper. Pointer down on the menu button calls `stopPropagation`, so that it never starts a drag.

### 2. Menu
shadcn `DropdownMenu` with a `DropdownMenuSub` for "Move to". Each status item shows its blaze. The menu opens from the trigger origin (160 ms `--ease-out`). Opening it with the keyboard is instant, with no animation (emil-design-eng). `memo(TaskCard)` stays effective: the menu content mounts only while open.

### 3. Copy link
`copyToClipboard(text)` uses `navigator.clipboard.writeText`, with a `document.execCommand("copy")` fallback inside a try/catch. The URL is `window.location.origin + pathname + "?task=" + id` (keeping the view: board or list).

### 4. Visual design (`docs/design-system.md` sections 10 and 11)
- **More button.** An `icon-sm` (28 px) ghost button with a 16 px `MoreHorizontal` icon (`aria-label` "More actions for <title>"), 6 px from the card's top and right edges, above the stretched link (z-index 1). On fine pointers it fades in on card hover and on focus within the card (opacity only, so it stays in the tab order); on touch devices it is always visible. While its menu is open it stays visible with `fill-selected`.
- **No overlap, no reflow.** The card title keeps 24 px of right padding at all times, so the button never covers text and nothing reflows when it appears.
- **Menu.** The design system menu (`docs/design-system.md` section 11). "Move to" opens a submenu of the other statuses, each with its blaze. Then "Copy link" (`Link` icon), and, with permission, a separator and "Delete" (`Trash2`, `danger` text and icon). Opened with the keyboard, it appears with no animation.
- **Drawer link button.** An `icon-sm` ghost button with the `Link` icon in the drawer header, with the tooltip "Copy link".

## Risks / Trade-offs

- [The clipboard API needs a secure context] → Production is HTTPS. Local is localhost, which counts as secure.
