import { Skeleton } from "@/components/ui/skeleton";
import { BOARD_STATUSES } from "../columns";
import { LANE_GRID, Lane } from "./lane";
import { TASK_CARD_CLASS } from "./task-card";

/** 4 lanes × 3 cards with the real lane grid and card size (PERF-30). */
export function BoardSkeleton() {
  return (
    <div className={LANE_GRID}>
      {BOARD_STATUSES.map((status) => (
        <Lane key={status} status={status}>
          {[0, 1, 2].map((index) => (
            <Skeleton key={index} className={TASK_CARD_CLASS} />
          ))}
        </Lane>
      ))}
    </div>
  );
}
