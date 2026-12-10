"use client";

import { Button } from "@/components/ui/button";
import { env } from "@/lib/env";

const DEMO_USERNAME = env.NEXT_PUBLIC_DEMO_USERNAME;
const DEMO_PASSWORD = env.NEXT_PUBLIC_DEMO_PASSWORD;

/** The demo credentials, or null when the demo is not configured (PRD 20.2). */
export const demoCredentials =
  DEMO_USERNAME && DEMO_PASSWORD
    ? { identifier: DEMO_USERNAME, password: DEMO_PASSWORD }
    : null;

interface DemoLoginButtonProps {
  /** Starts the demo login with the same mutation as the form. */
  onLogin: (credentials: { identifier: string; password: string }) => void;
  /** True while the demo login runs or the app navigates away after it. */
  loading: boolean;
  /** True while the form's own login runs. */
  disabled: boolean;
}

/**
 * "Try the demo" (FR-AUTH-11, design decision 3). Hidden when the demo vars
 * are missing. It sits under "Log in" behind an "or" divider.
 */
export function DemoLoginButton({
  onLogin,
  loading,
  disabled,
}: DemoLoginButtonProps) {
  if (!demoCredentials) return null;
  const credentials = demoCredentials;

  return (
    <>
      <div className="mt-4 mb-2 flex items-center gap-3" aria-hidden="true">
        <span className="h-px flex-1 bg-line" />
        <span className="text-small text-ink-muted">or</span>
        <span className="h-px flex-1 bg-line" />
      </div>
      <Button
        type="button"
        size="lg"
        variant="outline"
        className="w-full"
        loading={loading}
        disabled={disabled}
        // Keep focus in the field: a blur would show its error and shift the
        // button under the pointer before the click lands.
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => onLogin(credentials)}
      >
        Try the demo
      </Button>
    </>
  );
}
