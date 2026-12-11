"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useLayoutEffect, useState } from "react";
import { meQueryOptions } from "../queries";
import {
  SESSION_HINT_SCRIPT,
  clearSessionHintAttribute,
} from "../session-hint";

type Decision = "checking" | "public" | "away";

/**
 * Wraps the form of `/login` and `/register`, and sends a logged-in user to
 * `/projects` (PRD 8.5) without showing the form first:
 *
 * - On a full page load the inline script hides the form before first paint
 *   when the session hint is set. A visitor without the hint sees the static
 *   form at once (PERF-10).
 * - On a client navigation the cached user is known at render, so the form
 *   stays hidden while the redirect runs.
 *
 * The probe is silent: a logged-out visitor gets no session-ended signal.
 * Only the first answer after the page shows counts; a later success comes
 * from the login form, which navigates to its own `redirect` target.
 */
export function PublicOnly({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const me = useQuery({
    ...meQueryOptions,
    meta: { silentAuth: true },
    retry: false,
  });
  const [decision, setDecision] = useState<Decision>("checking");

  // Cache Components keeps the page alive (hidden) after a navigation: decide
  // again each time it shows.
  useLayoutEffect(() => () => setDecision("checking"), []);

  // The first answer after the page shows decides (set during render, so the
  // form never paints for a logged-in user on a client navigation).
  if (decision === "checking" && me.status !== "pending") {
    setDecision(me.status === "success" ? "away" : "public");
  }

  useEffect(() => {
    if (decision === "checking") return;
    if (decision === "away") router.replace("/projects");
    // React hides the form itself from here on.
    clearSessionHintAttribute();
  }, [decision, router]);

  const hidden = decision === "away";

  return (
    <>
      <script id="session-hint">{SESSION_HINT_SCRIPT}</script>
      <div
        data-public-only=""
        inert={hidden}
        style={hidden ? { visibility: "hidden" } : undefined}
      >
        {children}
      </div>
    </>
  );
}
