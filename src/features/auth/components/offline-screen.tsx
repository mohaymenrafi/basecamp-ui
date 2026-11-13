"use client";

import { WifiOffIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AuthShell } from "./auth-shell";

interface OfflineScreenProps {
  onRetry: () => void;
  retrying: boolean;
}

/**
 * Offline at start (PRD 11.16): the session check could not reach the API.
 * Same frame as the auth pages, with no panel (design decision 5).
 */
export function OfflineScreen({ onRetry, retrying }: OfflineScreenProps) {
  return (
    <AuthShell>
      <section
        aria-labelledby="offline-title"
        className="rounded-2xl border border-line bg-surface p-6 md:p-8"
      >
        <WifiOffIcon
          aria-hidden="true"
          className="mb-4 size-6 text-ink-muted"
        />
        <h1
          id="offline-title"
          className="mb-6 text-title font-semibold text-ink"
        >
          The server did not respond.
        </h1>
        <Button
          type="button"
          size="lg"
          className="w-full"
          loading={retrying}
          onClick={onRetry}
        >
          Retry
        </Button>
      </section>
    </AuthShell>
  );
}
