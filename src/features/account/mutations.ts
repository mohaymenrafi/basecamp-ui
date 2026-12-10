"use client";

import { useMutation } from "@tanstack/react-query";
import { notify } from "@/lib/notify";
import { changePassword } from "./api";
import { ACCOUNT_MESSAGES } from "./schemas";

/**
 * Changes the password (PRD 11.14). The form handles errors itself; on
 * success it shows "Password changed.".
 */
export function useChangePassword() {
  return useMutation({
    mutationFn: changePassword,
    meta: { handlesErrors: true },
    onSuccess: () => notify.success(ACCOUNT_MESSAGES.changed),
  });
}
