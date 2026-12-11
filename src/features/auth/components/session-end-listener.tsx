"use client";

import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { onSessionEnded } from "@/lib/auth-events";
import { notify } from "@/lib/notify";
import { loginPathForCurrentPage } from "../login-path";
import { runLogoutCleanups } from "../mutations";
import { authKeys } from "../queries";
import { setSessionHint } from "../session-hint";

export const SESSION_ENDED_MESSAGE = "Your session ended. Log in again.";

/**
 * Session end during use (PRD 8.4, design decision 2): run the logout
 * cleanups, clear the cache, go to login with the current page as `redirect`,
 * and show one toast. A visitor who never had a user in this tab gets the
 * quiet redirect from `AuthGate` instead.
 */
export function SessionEndListener() {
  const queryClient = useQueryClient();
  const router = useRouter();
  // Several requests can fail together; handle the first signal only. The
  // listener unmounts with the app routes, which resets the flag.
  const ending = useRef(false);

  useEffect(
    () =>
      onSessionEnded(() => {
        if (ending.current) return;
        if (queryClient.getQueryData(authKeys.me) === undefined) return;
        ending.current = true;

        const loginPath = loginPathForCurrentPage();
        setSessionHint(false);
        runLogoutCleanups();
        queryClient.clear();
        router.replace(loginPath);
        notify.error(SESSION_ENDED_MESSAGE);
      }),
    [queryClient, router],
  );

  return null;
}
