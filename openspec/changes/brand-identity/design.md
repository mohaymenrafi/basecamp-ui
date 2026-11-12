# Design

## Context

`docs/design-system.md` section 3 defines the logomark (exact SVG paths), the wordmark, the icon files and the brand field composition. Next.js 16 generates `icon`, `apple-icon` and `opengraph-image` from code and optimizes them statically at build time unless they use request-time APIs (`node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/01-metadata/app-icons.md` and `opengraph-image.md`). `ImageResponse` lays out with flexbox only and needs fonts as file data.

## Goals / Non-Goals

**Goals:**
- One source for the mark, used by the UI and by the generated images.
- Every tab, bookmark, home-screen icon and link preview shows the brand.
- Zero runtime cost: everything is generated at build.

**Non-Goals:**
- The trailhead panel on the auth pages (`auth-recovery-demo`).
- Marketing pages.

## Decisions

### 1. One source for the mark
`src/components/brand/logo-paths.ts` exports the `viewBox` (`0 0 32 32`), the tile radius (8) and the three paths from design system 3.1. `Logo` renders them with `var(--brand-mark)` and `var(--brand-mark-fg)`, which stay the same in both themes, so the in-app mark always matches the app icon (`primary` turns light mint in dark mode, which would change the brand). It has `aria-hidden="true"`. `Wordmark` renders `Logo` (24 px) and the text "Project Camp" (IBM Plex Sans 600, 15 px, tracking −0.005em, 10 px gap). The generated images use the same paths with the same values as hex (#1F6B53 and white), because `ImageResponse` does not read CSS variables. Alternative: an SVG file in `public/`. Rejected, because the generated images need the same geometry as data, and one module keeps the React mark and the images from drifting apart.

### 2. Icons
- `icon.tsx`: `size = { width: 32, height: 32 }`, `contentType = "image/png"`, the tile with an 8 px radius.
- `apple-icon.tsx`: 180 × 180, a square tile with no radius (iOS applies its own mask), the tent scaled to the same proportions.
- Delete `src/app/favicon.ico`. It is the Next.js default and would be served next to the new icon.

### 3. Link preview (design system 3.4)
`opengraph-image.tsx` exports `size = { width: 1200, height: 630 }` and `contentType = "image/png"`. `opengraph-image.alt.txt` holds: "Project Camp: a Kanban board where changes from teammates appear live."

Layout, flexbox only, background `#0C3127` (`brand-field`), 64 px padding:
- Top left: the 48 px logomark and "Project Camp" (32 px, 600, `#E4EBED`).
- Left column (max 600 px): the headline "Your team moves the work. Everyone sees it at once." (56 px, 600, line height 1.1, tracking −0.02em, `#E4EBED`), then "Plan tasks on one board. Changes from teammates appear live, with no reload." (26 px, 400, `#9EACB1`, the dark `ink-muted`).
- Right: a miniature board in the dark-theme hex values from design system 4.1. Four lanes (`#11191C`, 12 px radius) with blazes and counts, 1 to 3 cards each (`#172023`, 1 px `#293337` border, 8 px radius). The top card of Done has a 2 px `#59BA98` ring and an 18 px clay actor avatar on its top-right corner.

Fonts: `readFile(join(process.cwd(), "assets/fonts/IBMPlexSans-SemiBold.ttf"))` and the Regular file, as the Next.js docs show. IBM Plex is under the SIL Open Font License, so commit `OFL.txt` with the files. They are read only at build and are never sent to browsers.

### 4. Root metadata
In `src/app/layout.tsx`:
```ts
export const metadata: Metadata = {
  metadataBase: new URL("https://camp.mhabdullah.com"),
  title: "Project Camp",
  description: "A Kanban board for small teams. Changes from teammates appear live.",
  openGraph: { type: "website", siteName: "Project Camp", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};
```
No title template: pages already set full titles ("Log in · Project Camp"), and `DocumentTitle` renders full titles on app pages (FR-SHELL-07). A template would double the suffix. The `opengraph-image` file convention fills `og:image` and `twitter:image`.

### 5. Theme color
`export const viewport: Viewport = { themeColor: [{ media: "(prefers-color-scheme: light)", color: "#F4F7F8" }, { media: "(prefers-color-scheme: dark)", color: "#0D1417" }] }`. These are the canvas colors, so mobile browser chrome blends with the page. `theme-dark-mode` updates the meta when the user forces a theme.

## Risks / Trade-offs

- [`ImageResponse` renders an SVG stroke differently from the browser] → If the round pole tips look wrong in the generated PNG, draw them as filled paths for the images only.
- [Link previews are cached by chat apps and social sites] → Check the preview once after the first deploy. Later image changes may need the site's cache-refresh tool.
- [Preview deploys advertise the production URL in `og:url`] → Acceptable. Previews are for visual review only (PRD 8.2).
