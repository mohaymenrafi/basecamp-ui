"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { isApiError } from "@/lib/api-error";
import { loginPathForCurrentPage } from "../login-path";
import { meQueryOptions } from "../queries";
import { OfflineScreen } from "./offline-screen";

/**
 * The route guard (PRD 8.5, design decision 1). It renders the page at once,
 * so the shell, skeletons and page queries start while `GET /users/me` runs
 * (PERF-12). The cached user is reused on later navigations.
 */
export function AuthGate({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const me = useQuery(meQueryOptions);

  const error = me.status === "error" ? me.error : null;
  const unauthorized = isApiError(error) && error.status === 401;
  const offline = error !== null && !unauthorized;

  useEffect(() => {
    // Not logged in: a quiet redirect, no toast (the session-ended toast is
    // only for a user who had a session in this tab).
    if (unauthorized) router.replace(loginPathForCurrentPage());
  }, [unauthorized, router]);

  if (unauthorized) return null;
  if (offline) {
    return (
      <OfflineScreen
        onRetry={() => void me.refetch()}
        retrying={me.isRefetching}
      />
    );
  }
  return <>{children}</>;
}
