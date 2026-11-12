import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { Spinner } from "@/components/feedback/spinner";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center rounded-md border border-transparent text-body font-semibold whitespace-nowrap select-none",
    // Hover colors use `ease`; the press uses --ease-out (design system 9.2).
    "[transition:color_120ms_ease,background-color_120ms_ease,border-color_120ms_ease,transform_120ms_var(--ease-out)]",
    "active:scale-[0.97] motion-reduce:active:scale-100",
    "disabled:pointer-events-none disabled:opacity-50 aria-busy:disabled:opacity-100",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary-hover",
        outline: "border-line-strong bg-surface text-ink hover:bg-fill-hover",
        secondary:
          "bg-fill-selected text-ink hover:bg-[color-mix(in_oklab,var(--ink)_12%,transparent)]",
        ghost: "text-ink hover:bg-fill-hover aria-expanded:bg-fill-selected",
        destructive: "bg-danger text-danger-foreground hover:bg-danger-hover",
        "danger-ghost": "text-danger hover:bg-danger-subtle",
        link: "text-primary underline-offset-4 hover:underline active:scale-100",
      },
      size: {
        sm: "h-7 gap-1.5 px-2 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        md: "h-8 gap-1.5 px-3 has-data-[icon=inline-end]:pr-2.5 has-data-[icon=inline-start]:pl-2.5 pointer-coarse:h-10",
        lg: "h-10 gap-2 px-4 has-data-[icon=inline-end]:pr-3.5 has-data-[icon=inline-start]:pl-3.5",
        // 28 px icon buttons keep their look on touch but get a 40 px hit area.
        "icon-sm":
          "size-7 p-0 pointer-coarse:after:absolute pointer-coarse:after:-inset-[7px]",
        icon: "size-8 p-0 pointer-coarse:size-10",
      },
    },
    defaultVariants: { variant: "default", size: "md" },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    /** Keeps the width: the label turns invisible and a spinner sits over it. */
    loading?: boolean;
  };

function Button({
  className,
  variant,
  size,
  asChild = false,
  loading = false,
  disabled,
  children,
  ...props
}: ButtonProps) {
  const classes = cn(buttonVariants({ variant, size }), className);

  if (asChild) {
    return (
      <Slot.Root data-slot="button" className={classes} {...props}>
        {children}
      </Slot.Root>
    );
  }

  return (
    <button
      data-slot="button"
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      <span
        className={cn(
          "inline-flex items-center justify-center gap-[inherit]",
          loading && "invisible",
        )}
      >
        {children}
      </span>
      {loading && <Spinner className="absolute inset-0 m-auto" />}
    </button>
  );
}

export { Button, buttonVariants };
export type { ButtonProps };
