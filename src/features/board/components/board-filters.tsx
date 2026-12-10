"use client";

import type { ID } from "@/types/api";
import { AssigneeFilter } from "./assignee-filter";
import { SearchBox } from "./search-box";

/** The filter bar under the page header, 8 px gaps (design decision 4). */
export function BoardFilters({ projectId }: { projectId: ID }) {
  return (
    <div
      role="search"
      aria-label="Filter tasks"
      className="flex shrink-0 items-center gap-2 px-4 pb-3 md:px-6"
    >
      <SearchBox />
      <AssigneeFilter projectId={projectId} />
    </div>
  );
}
