import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex h-5 shrink-0 items-center gap-1.5 rounded-md px-1.5 text-caption font-semibold whitespace-nowrap",
  {
    variants: {
      variant: {
        neutral: "bg-fill-selected text-ink-muted",
        owner: "bg-primary-subtle text-primary",
        status: "bg-fill-selected text-ink",
      },
    },
    defaultVariants: { variant: "neutral" },
  },
);

const blazeColor = {
  backlog: "bg-status-backlog",
  todo: "bg-status-todo",
  progress: "bg-status-progress",
  done: "bg-status-done",
} as const;

type BadgeProps = React.ComponentProps<"span"> &
  VariantProps<typeof badgeVariants> & {
    /** With `variant="status"`: the blaze color. The text label carries the meaning. */
    status?: keyof typeof blazeColor;
  };

function Badge({ className, variant, status, children, ...props }: BadgeProps) {
  return (
    <span
      data-slot="badge"
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    >
      {variant === "status" && status && (
        <span
          aria-hidden="true"
          className={cn(
            "h-2.5 w-[3px] shrink-0 rounded-xs",
            blazeColor[status],
          )}
        />
      )}
      {children}
    </span>
  );
}

export { Badge, badgeVariants };
