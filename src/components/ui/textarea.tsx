import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-20 w-full rounded-lg bg-well px-3 py-2 text-ink shadow-well",
        "placeholder:text-ink-faint",
        "[transition:background-color_120ms_ease,box-shadow_120ms_ease] hover:bg-raised",
        "focus-visible:bg-raised focus-visible:shadow-[inset_0_0_0_1px_var(--ring),0_0_0_3px_color-mix(in_oklab,var(--ring)_20%,transparent)] focus-visible:outline-none",
        "aria-invalid:shadow-[inset_0_0_0_1px_var(--danger)]",
        "disabled:cursor-not-allowed disabled:bg-lane disabled:text-ink-faint disabled:hover:bg-lane",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
