import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * The page gutters for a state that replaces a whole page. States inside a
 * padded section do not need it.
 */
export const PAGE_STATE_CLASS = "px-4 pt-5 md:px-6";

type StateLayoutProps = {
  icon: LucideIcon;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  children?: React.ReactNode;
};

/**
 * The inline state anatomy (design system 11): a left-aligned block with a
 * 20 px icon, a `heading` title, one sentence and an optional action.
 */
export function StateLayout({
  icon: Icon,
  title,
  description,
  action,
  className,
  children,
}: StateLayoutProps) {
  return (
    <div className={cn("flex flex-col items-start gap-4", className)}>
      <div className="flex max-w-[72ch] flex-col items-start gap-1">
        <Icon aria-hidden="true" className="mb-2 size-5 text-ink-muted" />
        <h2 className="text-heading font-semibold text-balance text-ink">
          {title}
        </h2>
        {description ? (
          <p className="text-body text-pretty text-ink-muted">{description}</p>
        ) : null}
      </div>
      {action}
      {children}
    </div>
  );
}
