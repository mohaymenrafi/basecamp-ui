import { LockIcon } from "lucide-react";
import { GoToProjects } from "./go-to-projects";
import { StateLayout } from "./state-layout";

/** A page query returned 403 outside a project route (PRD 17.2). */
export function ForbiddenState({ className }: { className?: string }) {
  return (
    <StateLayout
      icon={LockIcon}
      title="You do not have access to this page."
      className={className}
      action={<GoToProjects />}
    />
  );
}
