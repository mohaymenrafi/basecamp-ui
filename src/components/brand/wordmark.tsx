import * as React from "react";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

/**
 * The wordmark: a 24 px logomark and "Project Camp" (design system 3.2).
 * The mark is hidden from assistive technology, so the name is read once.
 */
export function Wordmark({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      className={cn("inline-flex items-center gap-2.5 text-ink", className)}
      {...props}
    >
      <Logo size={24} />
      {/* 15 px and −0.005em are the wordmark's own values (design system 3.2), not a text role. */}
      <span className="text-[0.9375rem] leading-6 font-semibold tracking-[-0.005em] whitespace-nowrap">
        Project Camp
      </span>
    </span>
  );
}
