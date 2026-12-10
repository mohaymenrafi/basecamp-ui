"use client";

import { TriangleAlertIcon } from "lucide-react";
import { useEffect } from "react";
import { GoToProjects } from "@/components/feedback/go-to-projects";
import { StateLayout } from "@/components/feedback/state-layout";
import { Button } from "@/components/ui/button";
import { captureException } from "@/lib/monitoring";

export const APP_ERROR_TITLE = "Something went wrong. We recorded the error.";

/**
 * The app error boundary (PRD 11.16). It renders inside the shell and sends
 * the error to Sentry. "Reload" uses `retry`, which re-fetches and re-renders
 * the failed segment (Next.js 16).
 */
export default function AppError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  useEffect(() => {
    captureException(error);
  }, [error]);

  return (
    <div className="px-4 pt-8 md:px-6">
      <StateLayout
        icon={TriangleAlertIcon}
        title={APP_ERROR_TITLE}
        action={
          <div className="flex gap-2">
            <Button onClick={() => retry()}>Reload</Button>
            <GoToProjects />
          </div>
        }
      />
    </div>
  );
}
