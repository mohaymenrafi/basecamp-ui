import { CompassIcon } from "lucide-react";
import { GoToProjects } from "./go-to-projects";
import { StateLayout } from "./state-layout";

/** The not-found title for every project route (PRD 12.1 rule 5). */
export const PROJECT_NOT_FOUND_TITLE =
  "This project does not exist or you do not have access.";

type NotFoundStateProps = {
  /** The screen-specific title (PRD 17.2). */
  title: string;
  className?: string;
};

export function NotFoundState({ title, className }: NotFoundStateProps) {
  return (
    <StateLayout
      icon={CompassIcon}
      title={title}
      className={className}
      action={<GoToProjects />}
    />
  );
}
