import * as React from "react";
import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-20 w-full rounded-md border border-line-strong bg-surface px-2.5 py-1.5 text-ink",
        "placeholder:text-ink-muted",
        "[transition:border-color_120ms_ease] hover:border-ink-muted",
        "aria-invalid:border-danger",
        "disabled:cursor-not-allowed disabled:bg-lane disabled:text-ink-faint disabled:hover:border-line-strong",
        className,
      )}
      {...props}
    />
  );
}

export { Textarea };
