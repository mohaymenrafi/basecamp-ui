import {
  BRAND_HEX,
  LOGO_POLES_PATH,
  LOGO_POLES_STROKE_WIDTH,
  LOGO_SIZE,
  LOGO_TENT_WITH_DOOR_PATH,
  LOGO_VIEWBOX,
} from "./logo-paths";

type LogoImageProps = {
  /** Rendered width and height in px. */
  size: number;
  /** Tile corner radius in viewBox units (0 to 16). The app icon uses 8; iOS needs 0. */
  radius: number;
};

/**
 * The logomark for `ImageResponse` (icons and link preview). Same geometry as
 * `Logo`, with hex colors because `ImageResponse` cannot read CSS variables.
 */
export function LogoImage({ size, radius }: LogoImageProps) {
  return (
    <svg
      viewBox={LOGO_VIEWBOX}
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
    >
      <rect
        width={LOGO_SIZE}
        height={LOGO_SIZE}
        rx={radius}
        fill={BRAND_HEX.mark}
      />
      <path
        d={LOGO_TENT_WITH_DOOR_PATH}
        fillRule="evenodd"
        fill={BRAND_HEX.markFg}
      />
      <path
        d={LOGO_POLES_PATH}
        fill="none"
        stroke={BRAND_HEX.markFg}
        strokeWidth={LOGO_POLES_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
