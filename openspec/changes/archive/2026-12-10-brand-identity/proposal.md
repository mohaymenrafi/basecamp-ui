# Proposal

## Why

People often meet a portfolio app as a link preview first (LinkedIn, Slack, a résumé PDF), then as a browser tab. Today the repo ships the default Next.js favicon and no preview image, so every share of the link looks unfinished before anyone clicks it. `docs/design-system.md` defines a logomark and a "brand field" composition (sections 3.1 to 3.4). Building them once, before the first screens, means the auth pages, the app shell and the first public deploy all use the same identity.

## What Changes

- Add the `Logo` and `Wordmark` components (design system 3.1 and 3.2), built from one shared set of SVG paths.
- Generate the app icons from the logomark: `icon.tsx` (32 × 32 PNG) and `apple-icon.tsx` (180 × 180 PNG). Delete the default `favicon.ico`.
- Generate the link preview `opengraph-image.tsx` (1200 × 630) with the brand field composition (design system 3.4), plus its alt text.
- Set the root metadata: `metadataBase`, default title, description, Open Graph and Twitter card data, and `themeColor` for light and dark system appearance.
- Commit the IBM Plex Sans TTF files that `ImageResponse` reads at build time.

PRD IDs covered: 1.2 Goal 4 (a reviewer understands the product fast), 17.5 (design system). The assets are generated at build and add no client JavaScript.

Backend dependencies: none.

Changes that must be applied before this one: `setup-foundation`.

## Capabilities

### New Capabilities
- `brand-identity`: The logomark and wordmark, the app icons, the link preview and the root metadata that every page shares.

### Modified Capabilities
<!-- none -->

## Impact

- New files: `src/components/brand/{logo-paths.ts,logo.tsx,wordmark.tsx}`, `src/app/{icon,apple-icon,opengraph-image}.tsx`, `src/app/opengraph-image.alt.txt`, `assets/fonts/IBMPlexSans-{Regular,SemiBold}.ttf` with `assets/fonts/OFL.txt`.
- Deletes `src/app/favicon.ico`. The root layout gains `metadata` and `viewport` exports.
- No new dependencies: `ImageResponse` comes from `next/og`.
