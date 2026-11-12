import { CircleAlertIcon, InfoIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type NoticeProps = React.ComponentProps<"div"> & {
  /** `info`: a muted note. `caution`: a tinted note (conflict notice, preview banner). */
  variant?: "info" | "caution";
};

/** Inline note: 16 px icon and `small` text (design system 11). */
export function Notice({
  variant = "info",
  className,
  children,
  ...props
}: NoticeProps) {
  const Icon = variant === "caution" ? CircleAlertIcon : InfoIcon;
  return (
    <div
      data-slot="notice"
      data-variant={variant}
      className={cn(
        "flex items-start gap-2 text-small",
        variant === "info" && "text-ink-muted",
        variant === "caution" &&
          "rounded-lg bg-caution-subtle px-3 py-2 text-ink",
        className,
      )}
      {...props}
    >
      <Icon
        aria-hidden="true"
        className={cn(
          "mt-px size-4 shrink-0",
          variant === "caution" && "text-status-progress",
        )}
      />
      <div className="min-w-0 text-pretty">{children}</div>
    </div>
  );
}
