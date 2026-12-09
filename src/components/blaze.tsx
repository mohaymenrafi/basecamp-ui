import { cn } from "@/lib/utils";
import type { Identity } from "@/lib/identity";
import type { TaskStatus } from "@/types/api";

const STATUS_CLASS: Record<TaskStatus, string> = {
  backlog: "bg-status-backlog",
  todo: "bg-status-todo",
  "in-progress": "bg-status-progress",
  done: "bg-status-done",
};

type BlazeProps = {
  /** `sm` (8 px) inside badges and menus; `md` (10 px) elsewhere. */
  size?: "sm" | "md";
  className?: string;
} & (
  | { status: TaskStatus; identity?: never }
  | { identity: Identity; status?: never }
);

/**
 * The category marker: a small round lamp (the file keeps its old name so
 * branches in flight still import it) in a status or identity color
 * (design system 11). Always sits next to a text label, so it is hidden from
 * assistive technology and color is never the only signal.
 */
export function Blaze({
  size = "md",
  status,
  identity,
  className,
}: BlazeProps) {
  return (
    <span
      aria-hidden="true"
      data-slot="blaze"
      className={cn(
        "inline-block shrink-0 rounded-full",
        size === "sm" ? "size-2" : "size-2.5",
        status && STATUS_CLASS[status],
        className,
      )}
      style={
        identity ? { background: `var(--id-${identity}-mark)` } : undefined
      }
    />
  );
}
