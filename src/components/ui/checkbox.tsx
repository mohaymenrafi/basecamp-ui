"use client";

import * as React from "react";
import { Checkbox as CheckboxPrimitive } from "radix-ui";
import { cn } from "@/lib/utils";

function Checkbox({
  className,
  ...props
}: React.ComponentProps<typeof CheckboxPrimitive.Root>) {
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer group/checkbox relative flex size-4 shrink-0 items-center justify-center rounded-[5px] bg-raised text-primary-foreground shadow-[inset_0_0_0_1px_var(--line-strong)]",
        "[transition:box-shadow_120ms_ease,background-color_120ms_ease] hover:shadow-[inset_0_0_0_1px_var(--ink-muted)]",
        "data-[state=checked]:bg-primary data-[state=checked]:shadow-none data-[state=checked]:hover:bg-primary-hover",
        "disabled:cursor-not-allowed disabled:opacity-50",
        "aria-invalid:shadow-[inset_0_0_0_1px_var(--danger)]",
        // 40 px hit area on touch.
        "pointer-coarse:after:absolute pointer-coarse:after:-inset-3",
        className,
      )}
      {...props}
    >
      {/* The check draws in 150 ms; it appears at once under reduced motion. */}
      <CheckboxPrimitive.Indicator forceMount asChild>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          aria-hidden="true"
          className="size-4"
        >
          <path
            d="M4.25 8.5 6.75 11 11.75 5.5"
            pathLength={1}
            stroke="currentColor"
            strokeWidth={1.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-0 [stroke-dasharray:1] [stroke-dashoffset:1] [transition:stroke-dashoffset_150ms_var(--ease-out),opacity_150ms_var(--ease-out)] group-data-[state=checked]/checkbox:opacity-100 group-data-[state=checked]/checkbox:[stroke-dashoffset:0] motion-reduce:transition-none"
          />
        </svg>
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
