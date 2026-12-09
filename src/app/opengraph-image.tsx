import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { LogoImage } from "@/components/brand/logo-image";
import { BRAND_HEX, LOGO_TILE_RADIUS } from "@/components/brand/logo-paths";

// The link preview composition (design system 3.4), generated at build.
// It keeps IBM Plex: `ImageResponse` needs a font file, and the system face
// the app uses cannot be bundled.
// A generated image takes its alt text from this export: `opengraph-image.alt.txt`
// only applies to static image files.
export const alt =
  "Project Camp: a Kanban board where changes from teammates appear live.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Dark-theme token values (design system: color). `ImageResponse` cannot read CSS variables.
const DARK = {
  ink: "#EDECE8",
  inkMuted: "#B3B1AB",
  lane: "#1B1B19",
  surface: "#272725",
  line: "#3A3936",
  primary: "#5FB27A",
  backlog: "#A2A09A",
  todo: "#7FA6E8",
  progress: "#E2A45A",
  clayBg: "#5A3A2A",
  clayInk: "#F8D9C6",
} as const;

const FONT_FAMILY = "IBM Plex Sans";

// Read at module scope, as the Next.js docs show, so the image stays static.
// The files are read only at build and are never sent to browsers.
const [regular, semiBold] = await Promise.all([
  readFile(join(process.cwd(), "assets/fonts/IBMPlexSans-Regular.ttf")),
  readFile(join(process.cwd(), "assets/fonts/IBMPlexSans-SemiBold.ttf")),
]);

const lanes = [
  { name: "Backlog", lamp: DARK.backlog, cards: [64, 44] },
  { name: "To do", lamp: DARK.todo, cards: [52, 72, 40] },
  { name: "In progress", lamp: DARK.progress, cards: [70] },
  { name: "Done", lamp: DARK.primary, cards: [58, 46], live: true },
] as const;

function MiniCard({ width, live }: { width: number; live?: boolean }) {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        gap: 8,
        padding: 12,
        background: DARK.surface,
        border: `1px solid ${DARK.line}`,
        borderRadius: 8,
        ...(live ? { boxShadow: `0 0 0 2px ${DARK.primary}` } : {}),
      }}
    >
      <div
        style={{
          display: "flex",
          width: `${width}%`,
          height: 7,
          borderRadius: 4,
          background: DARK.line,
        }}
      />
      <div
        style={{
          display: "flex",
          width: "40%",
          height: 7,
          borderRadius: 4,
          background: DARK.line,
        }}
      />
      {live ? (
        <div
          style={{
            position: "absolute",
            top: -9,
            right: -9,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 18,
            height: 18,
            borderRadius: 9,
            background: DARK.clayBg,
            color: DARK.clayInk,
            fontSize: 9,
            fontWeight: 600,
          }}
        >
          M
        </div>
      ) : null}
    </div>
  );
}

function MiniBoard() {
  return (
    <div style={{ display: "flex", flexShrink: 0, gap: 8, width: 460 }}>
      {lanes.map((lane) => (
        <div
          key={lane.name}
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            gap: 8,
            padding: 8,
            height: 300,
            background: DARK.lane,
            borderRadius: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 6,
              height: 24,
              paddingLeft: 4,
              fontSize: 11,
              whiteSpace: "nowrap",
            }}
          >
            <div
              style={{
                display: "flex",
                width: 8,
                height: 8,
                borderRadius: 4,
                background: lane.lamp,
              }}
            />
            <div style={{ display: "flex", color: DARK.ink, fontWeight: 600 }}>
              {lane.name}
            </div>
            <div style={{ display: "flex", color: DARK.inkMuted }}>
              {lane.cards.length}
            </div>
          </div>
          {lane.cards.map((width, i) => (
            <MiniCard
              key={i}
              width={width}
              live={"live" in lane && lane.live && i === 0}
            />
          ))}
        </div>
      ))}
    </div>
  );
}

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: "100%",
        height: "100%",
        padding: 64,
        background: BRAND_HEX.field,
        fontFamily: FONT_FAMILY,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <LogoImage size={48} radius={LOGO_TILE_RADIUS} />
        <div
          style={{
            display: "flex",
            fontSize: 32,
            fontWeight: 600,
            letterSpacing: "-0.005em",
            color: DARK.ink,
          }}
        >
          Project Camp
        </div>
      </div>
      <div
        style={{
          display: "flex",
          flex: 1,
          alignItems: "center",
          justifyContent: "space-between",
          gap: 40,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flex: 1,
            gap: 24,
            maxWidth: 600,
          }}
        >
          <div
            style={{
              display: "flex",
              fontSize: 56,
              fontWeight: 600,
              lineHeight: 1.1,
              letterSpacing: "-0.02em",
              color: DARK.ink,
              textWrap: "balance",
            }}
          >
            Your team moves the work. Everyone sees it at once.
          </div>
          <div
            style={{
              display: "flex",
              fontSize: 26,
              fontWeight: 400,
              lineHeight: 1.4,
              color: DARK.inkMuted,
            }}
          >
            Plan tasks on one board. Changes from teammates appear live, with no
            reload.
          </div>
        </div>
        <MiniBoard />
      </div>
    </div>,
    {
      ...size,
      fonts: [
        { name: FONT_FAMILY, data: regular, style: "normal", weight: 400 },
        { name: FONT_FAMILY, data: semiBold, style: "normal", weight: 600 },
      ],
    },
  );
}
