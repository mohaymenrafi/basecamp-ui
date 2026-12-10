import { ListChecksIcon } from "lucide-react";
import { SubtaskProgressBar } from "@/features/subtasks/components/subtask-progress-bar";
import type { SubtaskCount } from "@/types/api";

/**
 * The card's subtask progress (PRD 11.8, design decision 4): an icon, "2/5"
 * and a 32 px bar, from `subtaskCount`. Hidden when the task has no
 * subtasks. Subtask changes in the drawer move the count in the board cache,
 * so it follows at once.
 */
export function SubtaskProgress({ count }: { count: SubtaskCount }) {
  const { done, total } = count;
  if (total === 0) return null;
  return (
    <span className="flex items-center gap-1.5 text-caption text-ink-muted tabular-nums">
      <ListChecksIcon aria-hidden="true" className="size-3.5 shrink-0" />
      <span aria-hidden="true">
        {done}/{total}
      </span>
      <span className="sr-only">
        {done} of {total} subtasks done
      </span>
      <SubtaskProgressBar done={done} total={total} className="w-8" />
    </span>
  );
}
