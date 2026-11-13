import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import { preconnect } from "react-dom";
import { SpeedInsights } from "@vercel/speed-insights/next";
import { PreviewBanner } from "@/components/layout/preview-banner";
import { env } from "@/lib/env";
import { WebVitals } from "@/lib/web-vitals";
import { Providers } from "./providers";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

// No title template: pages set full titles ("Log in · Project Camp"), so a
// template would double the suffix. `opengraph-image.tsx` fills og:image and twitter:image.
export const metadata: Metadata = {
  metadataBase: new URL("https://camp.mhabdullah.com"),
  title: "Project Camp",
  description:
    "A Kanban board for small teams. Changes from teammates appear live.",
  openGraph: { type: "website", siteName: "Project Camp", locale: "en_US" },
  twitter: { card: "summary_large_image" },
};

// The canvas colors, so mobile browser chrome blends with the page.
export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#F4F7F8" },
    { media: "(prefers-color-scheme: dark)", color: "#0D1417" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  preconnect(new URL(env.NEXT_PUBLIC_API_URL).origin, {
    crossOrigin: "use-credentials",
  });

  return (
    <html lang="en" className={`${plexSans.variable} h-full`}>
      {/* A 100dvh flex column: page areas below the banner fill the rest with
          `flex-1 min-h-0`, so the banner never adds a page scrollbar (design system 7.2). */}
      <body className="flex h-dvh flex-col">
        <PreviewBanner />
        <Providers>{children}</Providers>
        {/* Real-user Web Vitals per route pattern (PERF-01), from the deployed
            builds only: on Vercel the script and endpoint are same-origin, so
            the CSP allows them. Development logs to the console instead. */}
        {process.env.NODE_ENV === "production" ? <SpeedInsights /> : null}
        {process.env.NODE_ENV === "development" ? <WebVitals /> : null}
      </body>
    </html>
  );
}
