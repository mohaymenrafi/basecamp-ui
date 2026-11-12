import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// No text-* class on purpose: inputs inherit the body size (14 px), and the
// base layer lifts them to 16 px on coarse pointers so iOS does not zoom.
const inputVariants = cva(
  [
    "w-full min-w-0 rounded-md border border-line-strong bg-surface text-ink",
    "placeholder:text-ink-muted",
    "[transition:border-color_120ms_ease] hover:border-ink-muted",
    "aria-invalid:border-danger",
    "disabled:cursor-not-allowed disabled:bg-lane disabled:text-ink-faint disabled:hover:border-line-strong",
    "file:border-0 file:bg-transparent file:font-semibold file:text-ink",
  ],
  {
    variants: {
      size: {
        md: "h-8 px-2.5 pointer-coarse:h-10",
        lg: "h-10 px-3",
      },
    },
    defaultVariants: { size: "md" },
  },
);

function Input({
  className,
  size,
  type,
  ...props
}: Omit<React.ComponentProps<"input">, "size"> &
  VariantProps<typeof inputVariants>) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(inputVariants({ size }), className)}
      {...props}
    />
  );
}

export { Input, inputVariants };
