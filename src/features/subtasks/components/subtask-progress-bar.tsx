import { cn } from "@/lib/utils";

/**
 * A 2 px progress bar (design decision 4): a `line` track and an `ink-muted`
 * fill that turns `signal` green only at 100 %. It is decorative; the
 * "done/total" text next to it carries the information.
 */
export function SubtaskProgressBar({
  done,
  total,
  className,
}: {
  done: number;
  total: number;
  /** The width, for example `w-16` in the drawer and `w-8` on cards. */
  className?: string;
}) {
  const ratio = total > 0 ? Math.min(1, done / total) : 0;
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative block h-0.5 shrink-0 overflow-hidden rounded-full bg-line",
        className,
      )}
    >
      <span
        className={cn(
          "absolute inset-0 origin-left rounded-full [transition:scale_150ms_var(--ease-out),background-color_150ms_ease] motion-reduce:transition-none",
          ratio === 1 ? "bg-signal" : "bg-ink-muted",
        )}
        style={{ scale: `${ratio} 1` }}
      />
    </span>
  );
}
