/**
 * A control that appears on hover (`responsive-layout` design decision 5).
 * Hidden until its `group` row is hovered or holds focus, and always shown on
 * devices without hover or with a coarse pointer, so touch users see it and
 * keyboard users reach it. The row needs the `group` class.
 */
export const HOVER_REVEAL =
  "opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100 [@media(hover:none)]:opacity-100";
