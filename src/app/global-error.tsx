"use client";

import { useEffect } from "react";
import { captureException } from "@/lib/monitoring";

// This boundary replaces the root layout, so the app's CSS may not load.
// It inlines the light token values (design decision 3); keep them in sync
// with `globals.css`.
const TOKENS = {
  canvas: "oklch(0.974 0.004 222)",
  surface: "oklch(1 0 0)",
  line: "oklch(0.912 0.008 222)",
  ink: "oklch(0.235 0.024 230)",
  primary: "oklch(0.475 0.083 168)",
  onPrimary: "oklch(1 0 0)",
};

const button: React.CSSProperties = {
  height: 32,
  padding: "0 12px",
  borderRadius: 6,
  font: "inherit",
  fontWeight: 600,
  cursor: "pointer",
};

/** A failure of the root layout (PRD 11.16). */
export default function GlobalError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    captureException(error);
  }, [error]);

  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          minHeight: "100dvh",
          display: "grid",
          placeItems: "center",
          padding: 16,
          background: TOKENS.canvas,
          color: TOKENS.ink,
          font: "14px/20px ui-sans-serif, system-ui, sans-serif",
        }}
      >
        <main
          style={{
            maxWidth: 400,
            width: "100%",
            boxSizing: "border-box",
            padding: 32,
            borderRadius: 12,
            border: `1px solid ${TOKENS.line}`,
            background: TOKENS.surface,
          }}
        >
          <h1 style={{ margin: "0 0 24px", fontSize: 16, lineHeight: "24px" }}>
            Something went wrong. We recorded the error.
          </h1>
          <div style={{ display: "flex", gap: 8 }}>
            <button
              type="button"
              onClick={() => retry()}
              style={{
                ...button,
                border: "1px solid transparent",
                background: TOKENS.primary,
                color: TOKENS.onPrimary,
              }}
            >
              Reload
            </button>
            {/* A full page load: the router may be what failed. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages -- a full load on purpose */}
            <a
              href="/projects"
              style={{
                ...button,
                display: "inline-flex",
                alignItems: "center",
                textDecoration: "none",
                boxSizing: "border-box",
                border: `1px solid ${TOKENS.line}`,
                color: TOKENS.ink,
              }}
            >
              Go to projects
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}
