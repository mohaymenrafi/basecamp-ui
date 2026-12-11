"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { demoCredentials } from "@/features/auth/components/demo-login-button";
import { isEmailNotVerified, useLogin } from "@/features/auth/mutations";
import { toApiError } from "@/lib/api-error";
import { notify } from "@/lib/notify";

interface LandingDemoButtonProps {
  /** `outline` in the header, the graphite key in the hero (One Key Rule). */
  variant: "default" | "outline";
  size: "md" | "lg";
}

/**
 * "Try the demo" on the landing page (FR-LAND-02, landing-page decision 2).
 * It logs in as the demo user and lands on `/projects`, like the button on the
 * login screen. Without the demo variables it is a link to `/login`.
 */
export function LandingDemoButton({ variant, size }: LandingDemoButtonProps) {
  const login = useLogin();

  if (!demoCredentials) {
    return (
      <Button asChild variant={variant} size={size}>
        <Link href="/login">Try the demo</Link>
      </Button>
    );
  }
  const credentials = demoCredentials;
  // Stay busy while the app navigates away after a successful login.
  const busy =
    login.isPending || login.isSuccess || isEmailNotVerified(login.error);

  return (
    <Button
      type="button"
      variant={variant}
      size={size}
      loading={busy}
      disabled={busy}
      onClick={() =>
        login.mutate(
          { ...credentials, redirect: null },
          {
            // `useLogin` handles an unverified email by navigating.
            onError: (error) => {
              if (!isEmailNotVerified(error)) {
                notify.error(toApiError(error).message);
              }
            },
          },
        )
      }
    >
      Try the demo
    </Button>
  );
}
