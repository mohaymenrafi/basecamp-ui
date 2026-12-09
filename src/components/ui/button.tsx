import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { Spinner } from "@/components/feedback/spinner";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 items-center justify-center rounded-lg text-body font-semibold whitespace-nowrap select-none",
    // Keys press in by 1 px and lose their drop shadow (design system: keys).
    "[transition:color_120ms_ease,background-color_120ms_ease,box-shadow_120ms_ease,transform_120ms_var(--ease-out)]",
    "active:translate-y-px motion-reduce:active:translate-y-0",
    "disabled:pointer-events-none disabled:opacity-50 aria-busy:disabled:opacity-100",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground shadow-primary hover:bg-primary-hover active:shadow-none",
        outline:
          "bg-raised text-ink shadow-key hover:bg-[color-mix(in_oklab,var(--raised)_97%,var(--ink))] active:shadow-key-pressed aria-expanded:shadow-key-pressed",
        secondary:
          "bg-raised text-ink shadow-key hover:bg-[color-mix(in_oklab,var(--raised)_97%,var(--ink))] active:shadow-key-pressed",
        ghost:
          "text-ink hover:bg-fill-hover active:bg-fill-selected aria-expanded:bg-fill-selected",
        destructive:
          "bg-danger text-danger-foreground shadow-card hover:bg-danger-hover active:shadow-none",
        "danger-ghost": "text-danger hover:bg-danger-subtle",
        link: "text-primary underline-offset-4 hover:underline active:scale-100",
      },
      size: {
        sm: "h-7 gap-1.5 px-2 has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5",
        md: "h-9 gap-1.5 px-3.5 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3 pointer-coarse:h-10",
        lg: "h-10 gap-2 px-4.5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
        // 28 px icon buttons keep their look on touch but get a 40 px hit area.
        "icon-sm":
          "size-7 p-0 pointer-coarse:after:absolute pointer-coarse:after:-inset-[7px]",
        icon: "size-9 p-0 pointer-coarse:size-10",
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
