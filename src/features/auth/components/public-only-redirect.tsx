"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { meQueryOptions } from "../queries";

/**
 * Sends a logged-in user from `/login` or `/register` to `/projects` (PRD 8.5).
 * It renders nothing, so the static form shows at once (PERF-10). The probe
 * is silent: a logged-out visitor gets no session-ended signal.
 *
 * Only the first result after mount counts. A later success comes from the
 * login form, which navigates to its own `redirect` target.
 */
export function PublicOnlyRedirect() {
  const router = useRouter();
  const me = useQuery({
    ...meQueryOptions,
    meta: { silentAuth: true },
    retry: false,
  });
  const decided = useRef(false);

  useEffect(() => {
    if (decided.current || me.status === "pending") return;
    decided.current = true;
    if (me.status === "success") router.replace("/projects");
  }, [me.status, router]);

  return null;
}
