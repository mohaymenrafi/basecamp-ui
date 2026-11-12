import { ImageResponse } from "next/og";
import { LogoImage } from "@/components/brand/logo-image";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

// A square tile: iOS applies its own rounded mask.
export default function AppleIcon() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%" }}>
      <LogoImage size={size.width} radius={0} />
    </div>,
    size,
  );
}
