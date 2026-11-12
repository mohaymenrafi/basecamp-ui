import { InboxIcon, type LucideIcon } from "lucide-react";
import { StateLayout } from "./state-layout";

type EmptyStateProps = {
  title: string;
  description?: React.ReactNode;
  /** A button from the screen spec, for example "Create project". */
  action?: React.ReactNode;
  icon?: LucideIcon;
  /** First-run slot for the ghost cards (design system 12.4). */
  preview?: React.ReactNode;
  className?: string;
};

/** An empty list (PRD 17.2). Copy comes from the screen spec. */
export function EmptyState({
  icon = InboxIcon,
  preview,
  ...props
}: EmptyStateProps) {
  return (
    <StateLayout icon={icon} {...props}>
      {preview}
    </StateLayout>
  );
}
