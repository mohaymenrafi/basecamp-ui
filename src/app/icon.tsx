import { ImageResponse } from "next/og";
import { LogoImage } from "@/components/brand/logo-image";
import { LOGO_TILE_RADIUS } from "@/components/brand/logo-paths";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%" }}>
      <LogoImage size={size.width} radius={LOGO_TILE_RADIUS} />
    </div>,
    size,
  );
}
