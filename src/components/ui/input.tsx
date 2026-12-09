import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

// No text-* class on purpose: inputs inherit the body size (14 px), and the
// base layer lifts them to 16 px on coarse pointers so iOS does not zoom.
const inputVariants = cva(
  [
    "w-full min-w-0 rounded-lg bg-well text-ink shadow-well",
    "placeholder:text-ink-faint",
    // A recessed well that lifts to white with a green ring when focused.
    "[transition:background-color_120ms_ease,box-shadow_120ms_ease] hover:bg-raised",
    "focus-visible:bg-raised focus-visible:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_color-mix(in_oklab,var(--ring)_20%,transparent)] focus-visible:outline-none",
    "aria-invalid:shadow-[inset_0_0_0_1px_var(--danger)] aria-invalid:focus-visible:shadow-[inset_0_0_0_1px_var(--danger),0_0_0_3px_color-mix(in_oklab,var(--danger)_18%,transparent)]",
    "disabled:cursor-not-allowed disabled:bg-lane disabled:text-ink-faint disabled:hover:bg-lane",
    "file:border-0 file:bg-transparent file:font-semibold file:text-ink",
  ],
  {
    variants: {
      size: {
        md: "h-9 px-3 pointer-coarse:h-10",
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
