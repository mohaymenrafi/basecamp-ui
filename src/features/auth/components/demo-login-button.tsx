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

interface DemoCredentialsHintProps {
  /** Puts the demo credentials into the form fields. */
  onFill: (credentials: { identifier: string; password: string }) => void;
  disabled: boolean;
}

/**
 * The public demo account, shown above the login fields so a visitor who lands
 * on `/login` directly can see it. "Fill in" puts it into the fields. Hidden
 * when the demo vars are missing.
 */
export function DemoCredentialsHint({
  onFill,
  disabled,
}: DemoCredentialsHintProps) {
  if (!demoCredentials) return null;
  const credentials = demoCredentials;

  return (
    <div className="mb-5 flex items-center justify-between gap-3 rounded-lg border border-line px-3 py-2.5">
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-0.5 text-small">
        <dt className="text-ink-muted">Demo user</dt>
        <dd className="font-medium text-ink">{credentials.identifier}</dd>
        <dt className="text-ink-muted">Password</dt>
        <dd className="font-medium text-ink">{credentials.password}</dd>
      </dl>
      <Button
        type="button"
        size="sm"
        variant="secondary"
        disabled={disabled}
        onPointerDown={(event) => event.preventDefault()}
        onClick={() => onFill(credentials)}
      >
        Fill in
      </Button>
    </div>
  );
}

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
