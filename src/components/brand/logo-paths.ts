/**
 * The logomark geometry (design system 3.1). One source for the React mark and
 * the generated images (`icon`, `apple-icon`, `opengraph-image`), so they never drift.
 */
export const LOGO_VIEWBOX = "0 0 32 32";
export const LOGO_SIZE = 32;
export const LOGO_TILE_RADIUS = 8;

/** The tent body, filled with the tent color. */
export const LOGO_TENT_PATH = "M16 9.25 25.75 24.5H6.25Z";
/** The door, cut out of the tent base by filling it with the tile color. */
export const LOGO_DOOR_PATH = "M16 16.75 19.6 24.5h-7.2Z";
/** The crossed pole tips above the apex, drawn as a stroke. */
/**
 * Tent and door as one even-odd path, so the door is a real cut-out and no
 * anti-aliased tent edge shows under it. Render with `fillRule="evenodd"`.
 */
export const LOGO_TENT_WITH_DOOR_PATH = `${LOGO_TENT_PATH} ${LOGO_DOOR_PATH}`;
export const LOGO_POLES_PATH = "M13.9 5.9 16 9.25l2.1-3.35";
export const LOGO_POLES_STROKE_WIDTH = 1.6;

/**
 * Hex values for `ImageResponse`, which cannot read CSS variables.
 * They match the `brand-mark`, `brand-mark-fg` and `brand-field` tokens.
 */
export const BRAND_HEX = {
  mark: "#1F6B53",
  markFg: "#FFFFFF",
  field: "#0C3127",
} as const;
