import type { Metadata } from "next";
import { IBM_Plex_Sans } from "next/font/google";
import { preconnect } from "react-dom";
import { env } from "@/lib/env";
import "./globals.css";

const plexSans = IBM_Plex_Sans({
  variable: "--font-plex-sans",
  subsets: ["latin"],
  weight: ["400", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "Project Camp",
  description:
    "A Kanban board for small teams. Changes from teammates appear live.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  preconnect(new URL(env.NEXT_PUBLIC_API_URL).origin, {
    crossOrigin: "use-credentials",
  });

  return (
    <html lang="en" className={`${plexSans.variable} h-full`}>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
