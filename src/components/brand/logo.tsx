import * as React from "react";
import { cn } from "@/lib/utils";
import {
  LOGO_POLES_PATH,
  LOGO_POLES_STROKE_WIDTH,
  LOGO_SIZE,
  LOGO_TENT_WITH_DOOR_PATH,
  LOGO_TILE_RADIUS,
  LOGO_VIEWBOX,
} from "./logo-paths";

type LogoProps = Omit<React.ComponentProps<"svg">, "children"> & {
  /** Rendered width and height in px. */
  size?: number;
};

/**
 * The logomark: a pine tile with a white tent (design system 3.1).
 * Decorative: text next to it carries the name. Same colors in both themes.
 */
export function Logo({ size = 24, className, ...props }: LogoProps) {
  return (
    <svg
      viewBox={LOGO_VIEWBOX}
      width={size}
      height={size}
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      focusable="false"
      className={cn("shrink-0", className)}
      {...props}
    >
      <rect
        width={LOGO_SIZE}
        height={LOGO_SIZE}
        rx={LOGO_TILE_RADIUS}
        fill="var(--brand-mark)"
      />
      <path
        d={LOGO_TENT_WITH_DOOR_PATH}
        fillRule="evenodd"
        fill="var(--brand-mark-fg)"
      />
      <path
        d={LOGO_POLES_PATH}
        fill="none"
        stroke="var(--brand-mark-fg)"
        strokeWidth={LOGO_POLES_STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
