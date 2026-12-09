/**
 * The logomark geometry (design system: brand). A graphite key with a light
 * tent and one orange dot, after the Braun calculator keys. One source for the
 * React mark and the generated images (`icon`, `apple-icon`,
 * `opengraph-image`), so they never drift.
 */
export const LOGO_VIEWBOX = "0 0 32 32";
export const LOGO_SIZE = 32;
export const LOGO_TILE_RADIUS = 9;

/** The tent body. */
export const LOGO_TENT_PATH = "M15 9 24.5 24H5.5Z";
/** The door, cut out of the tent base. */
export const LOGO_DOOR_PATH = "M15 16.5 18.4 24h-6.8Z";
/**
 * Tent and door as one even-odd path, so the door is a real cut-out and no
 * anti-aliased tent edge shows under it. Render with `fillRule="evenodd"`.
 */
export const LOGO_TENT_WITH_DOOR_PATH = `${LOGO_TENT_PATH} ${LOGO_DOOR_PATH}`;
/** The orange dot: the one coloured key on the instrument. */
export const LOGO_DOT = { cx: 23.5, cy: 9.5, r: 2.75 } as const;

/**
 * Hex values for `ImageResponse`, which cannot read CSS variables.
 * They match the `brand-mark`, `brand-mark-fg`, `brand-field` and
 * `key-orange` tokens.
 */
export const BRAND_HEX = {
  mark: "#1F1F1D",
  markFg: "#F1F0EC",
  field: "#141412",
  dot: "#E36927",
} as const;
