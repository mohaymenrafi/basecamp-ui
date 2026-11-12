import { CircleAlertIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StateLayout } from "./state-layout";

type ErrorStateProps = {
  /** The API message. */
  message?: string;
  onRetry: () => void;
  /** True while the retry runs. */
  retrying?: boolean;
  className?: string;
};

/** A failed page query (PRD 17.2). Network errors on queries get this, not a toast. */
export function ErrorState({
  message,
  onRetry,
  retrying,
  className,
}: ErrorStateProps) {
  return (
    <StateLayout
      icon={CircleAlertIcon}
      title="The data did not load."
      description={message}
      className={className}
      action={
        <Button variant="outline" onClick={onRetry} loading={retrying}>
          Retry
        </Button>
      }
    />
  );
}
