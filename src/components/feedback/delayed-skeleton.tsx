import { cn } from "@/lib/utils";

/**
 * Wraps a skeleton so it shows only when loading takes more than 200 ms
 * (PRD 17.2). It is in the DOM from the start and only its opacity is
 * delayed, so it reserves the content's space (PERF-30) without a timer.
 */
export function DelayedSkeleton({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="delayed-skeleton"
      role="status"
      aria-busy="true"
      aria-label="Loading"
      className={cn("animate-delayed-appear", className)}
      {...props}
    />
  );
}
