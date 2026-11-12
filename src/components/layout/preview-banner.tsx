import { TriangleAlertIcon } from "lucide-react";
import { env } from "@/lib/env";

/**
 * Shown on Vercel preview deploys only (PRD 8.2): preview URLs are cross-site
 * for the API cookies, so login does not work there. Rendered on the server
 * into the static HTML, in normal flow, so it causes no layout shift.
 */
export function PreviewBanner() {
  if (env.NEXT_PUBLIC_APP_ENV !== "preview") return null;

  return (
    <div
      role="note"
      className="flex h-8 shrink-0 items-center justify-center gap-2 border-b border-line bg-caution-subtle px-4 text-small text-ink"
    >
      <TriangleAlertIcon
        aria-hidden="true"
        className="size-4 shrink-0 text-status-progress"
      />
      <p className="truncate">
        Preview build. Login works only on the production domain.
      </p>
    </div>
  );
}
