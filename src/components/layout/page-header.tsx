import { cn } from "@/lib/utils";

interface PageHeaderProps {
  title: string;
  /** An optional switcher next to the title (for example a view switch). */
  switcher?: React.ReactNode;
  /** `md` buttons on the right. */
  actions?: React.ReactNode;
  className?: string;
}

/**
 * The page title row: 20 px top, 12 px bottom, 24 px sides (design decision 3).
 * `shrink-0`: `<main>` is a flex column, and `min-h-14` replaces the automatic
 * minimum, so without it the row shrinks to 56 px once the content overflows,
 * and the title jumps up when a long list loads (CLS).
 *
 * On phones a header with a switcher uses two rows, so the title keeps the
 * full width: the title first, then the switcher and the actions.
 */
export function PageHeader({
  title,
  switcher,
  actions,
  className,
}: PageHeaderProps) {
  return (
    <div
      className={cn(
        "flex min-h-14 shrink-0 items-center gap-4 px-4 pt-5 pb-3 md:px-6",
        switcher && "max-sm:flex-wrap max-sm:gap-y-2",
        className,
      )}
    >
      <div
        className={cn(
          "flex min-w-0 items-center gap-3",
          switcher && "max-sm:contents",
        )}
      >
        <h1
          className={cn(
            "truncate text-title font-semibold text-ink",
            switcher && "max-sm:basis-full",
          )}
        >
          {title}
        </h1>
        {switcher}
      </div>
      {actions ? (
        <div className="ml-auto flex shrink-0 items-center gap-2">
          {actions}
        </div>
      ) : null}
    </div>
  );
}
