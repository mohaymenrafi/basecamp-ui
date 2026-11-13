"use client";

import { useEffect, useRef } from "react";
import { onEmailNotVerified } from "@/lib/auth-events";
import { useLogout } from "../mutations";

/**
 * Defensive rule from PRD 8.6: a 403 `EMAIL_NOT_VERIFIED` on any request
 * (the client never emits it for the login response) logs out locally and
 * goes to /verify-email. It should never run against the current backend,
 * because an unverified user cannot log in (D-16).
 */
export function EmailNotVerifiedListener() {
  const logout = useLogout();
  // Several requests can fail together; handle the first signal only.
  const handling = useRef(false);

  useEffect(
    () =>
      onEmailNotVerified(() => {
        if (handling.current) return;
        handling.current = true;
        void logout({ to: "/verify-email" });
      }),
    [logout],
  );

  return null;
}
