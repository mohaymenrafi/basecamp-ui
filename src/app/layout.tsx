import type { Metadata, Viewport } from "next";
import { preconnect } from "react-dom";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { PreviewBanner } from "@/components/layout/preview-banner";
import { ThemeScript } from "@/components/theme-script";
import { env } from "@/lib/env";
import { THEME_COLORS } from "@/lib/theme";
import { WebVitals } from "@/lib/web-vitals";
import { WebVitalsDebug } from "@/lib/web-vitals-debug";
import { Providers } from "./providers";
import "./globals.css";

// No title template: pages set full titles ("Log in · Project Camp"), so a
// template would double the suffix. `opengraph-image.tsx` fills og:image and twitter:image.
export const metadata: Metadata = {
  metadataBase: new URL("https://camp.mhrafi.dev"),
  title: "Project Camp",
  description:
    "A Kanban board for small teams: projects, tasks, notes and member roles.",
  openGraph: { type: "website", siteName: "Project Camp", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

// The canvas colors, so mobile browser chrome blends with the page. A forced
// Light or Dark choice overrides both metas (`src/lib/theme.ts`).
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: THEME_COLORS.light },
    { media: "(prefers-color-scheme: dark)", color: THEME_COLORS.dark },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  preconnect(new URL(env.NEXT_PUBLIC_API_URL).origin, {
    crossOrigin: "use-credentials",
  });

  return (
    // The theme script adds `dark` and `color-scheme` before React hydrates.
    <html lang="en" className="h-full" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      {/* A 100dvh flex column: page areas below the banner fill the rest with
          `flex-1 min-h-0`, so the banner never adds a page scrollbar (design system 7.2). */}
      <body className="flex h-dvh flex-col">
        <PreviewBanner />
        <Providers>{children}</Providers>
        {/* Real-user Web Vitals per route pattern (PERF-01), from the deployed
            builds only: on Vercel the script and endpoint are same-origin, so
            the CSP allows them. Development logs to the console instead. */}
        {process.env.NODE_ENV === "production" ? <SpeedInsights /> : null}
        {process.env.NODE_ENV === "development" ? (
          <>
            <WebVitals />
            <WebVitalsDebug />
          </>
        ) : null}
      </body>
    </html>
  );
}
