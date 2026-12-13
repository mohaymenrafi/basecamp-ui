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

/**
 * The demo user's teammates in the API seed. They share its password, and
 * both are on Alice's "Website Redesign" project with a lower role, so a
 * visitor can compare what each role is allowed to do (PRD 20.2).
 */
const DEMO_TEAMMATES = [
  { identifier: "bob", role: "Admin" },
  { identifier: "carol", role: "Member" },
] as const;

interface DemoCredentialsHintProps {
  /** Puts the demo credentials into the form fields. */
  onFill: (credentials: { identifier: string; password: string }) => void;
  disabled: boolean;
}

/**
 * The public demo accounts, shown above the login fields so a visitor who
 * lands on `/login` directly can see them. The main demo user comes first;
 * its teammates follow, one per role. "Fill in" puts an account into
 * the fields. Hidden when the demo vars are missing.
 */
export function DemoCredentialsHint({
  onFill,
  disabled,
}: DemoCredentialsHintProps) {
  if (!demoCredentials) return null;
  const { identifier: main, password } = demoCredentials;
  const accounts = [{ identifier: main, role: "Owner" }, ...DEMO_TEAMMATES];

  return (
    <div className="mb-5 rounded-lg border border-line px-3 py-2.5 text-small">
      <p className="text-ink-muted">
        Demo accounts · password{" "}
        <span className="font-medium text-ink">{password}</span>
      </p>
      <ul className="mt-2 flex flex-col gap-1.5">
        {accounts.map(({ identifier, role }) => (
          <li
            key={identifier}
            className="flex items-center justify-between gap-3"
          >
            <span>
              <span className="font-medium text-ink">{identifier}</span>{" "}
              <span className="text-ink-muted">· {role}</span>
            </span>
            <FillButton
              label="Fill in"
              ariaLabel={`Fill in ${identifier}`}
              disabled={disabled}
              onFill={() => onFill({ identifier, password })}
            />
          </li>
        ))}
      </ul>
      <p className="mt-2 border-t border-line pt-2 text-ink-muted">
        Roles are for the Website Redesign project. Log in as bob or carol to
        see what each one can do.
      </p>
    </div>
  );
}

function FillButton({
  label,
  ariaLabel,
  disabled,
  onFill,
}: {
  label: string;
  ariaLabel?: string;
  disabled: boolean;
  onFill: () => void;
}) {
  return (
    <Button
      type="button"
      size="sm"
      variant="secondary"
      aria-label={ariaLabel}
      disabled={disabled}
      // Keep focus in the field: a blur would show its error and shift the
      // layout under the pointer before the click lands.
      onPointerDown={(event) => event.preventDefault()}
      onClick={onFill}
    >
      {label}
    </Button>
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
