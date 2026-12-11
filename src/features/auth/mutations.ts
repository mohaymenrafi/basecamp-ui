"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { useCallback } from "react";
import { isApiError } from "@/lib/api-error";
import { safeRedirect } from "@/lib/safe-redirect";
import {
  login,
  logout,
  register,
  type LoginInput,
  type RegisterInput,
} from "./api";
import { meQueryOptions } from "./queries";
import { setSessionHint } from "./session-hint";

/** `/verify-email`, with `?email=` only when the value is an email. */
function verifyEmailPath(identifier: string): Route {
  return (
    identifier.includes("@")
      ? `/verify-email?email=${encodeURIComponent(identifier)}`
      : "/verify-email"
  ) as Route;
}

/** True when `useLogin` handles the error by navigating, not with a form error. */
export function isEmailNotVerified(error: unknown): boolean {
  return (
    isApiError(error) &&
    error.status === 403 &&
    error.code === "EMAIL_NOT_VERIFIED"
  );
}

export interface LoginVariables extends LoginInput {
  /** The raw `redirect` search param; it goes through `safeRedirect`. */
  redirect?: string | null;
}

/**
 * Login (FR-AUTH-02): start the session, cache the current user, then go to
 * the safe redirect target. A 403 `EMAIL_NOT_VERIFIED` goes to `/verify-email`
 * instead of a form error (FR-AUTH-10). The form shows every other error.
 */
export function useLogin() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async ({ redirect, ...input }: LoginVariables) => {
      await login(input);
      await queryClient.fetchQuery(meQueryOptions);
      return safeRedirect(redirect);
    },
    meta: { handlesErrors: true },
    onSuccess: (target) => {
      router.replace(target);
    },
    onError: (error, { identifier }) => {
      if (isEmailNotVerified(error)) {
        router.replace(verifyEmailPath(identifier));
      }
    },
  });
}

/**
 * Register (FR-AUTH-06): no login and no toast. The API starts no session for
 * an unverified user (D-16), so the next step is the verify email screen.
 */
export function useRegister() {
  const router = useRouter();

  return useMutation({
    mutationFn: (input: RegisterInput) => register(input),
    meta: { handlesErrors: true },
    onSuccess: (_user, { email }) => {
      router.replace(verifyEmailPath(email));
    },
  });
}

type Cleanup = () => void;

const logoutCleanups = new Set<Cleanup>();

/**
 * Registers work that must run on logout (for example the socket disconnect).
 * Returns a function that removes it.
 */
export function registerLogoutCleanup(cleanup: Cleanup): () => void {
  logoutCleanups.add(cleanup);
  return () => {
    logoutCleanups.delete(cleanup);
  };
}

/** Runs every registered cleanup. One failing cleanup does not stop the rest. */
export function runLogoutCleanups(): void {
  for (const cleanup of logoutCleanups) {
    try {
      cleanup();
    } catch {
      // One failing cleanup must not keep the user logged in locally.
    }
  }
}

export interface LogoutOptions {
  /** Where to go after logout. Default: `/login`. */
  to?: Route;
}

/**
 * Logout (FR-AUTH-08): call the API, run the registered cleanups, clear the
 * whole query cache, then navigate. A failed request still logs out locally.
 */
export function useLogout() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useCallback(
    async ({ to = "/login" }: LogoutOptions = {}) => {
      await logout().catch(() => {});
      setSessionHint(false);
      runLogoutCleanups();
      queryClient.clear();
      router.replace(to);
    },
    [queryClient, router],
  );
}
