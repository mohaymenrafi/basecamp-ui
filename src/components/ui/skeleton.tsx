import * as React from "react";
import { cn } from "@/lib/utils";

// `lane` block with a gradient that travels across it. Give it the size and
// radius of the real content (PERF-30). Under reduced motion it stays a still
// block.
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="skeleton"
      aria-hidden="true"
      className={cn(
        "relative overflow-hidden rounded-md bg-lane",
        "after:absolute after:inset-0 after:animate-shimmer after:bg-linear-to-r after:from-transparent after:via-fill-hover after:to-transparent motion-reduce:after:hidden",
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
