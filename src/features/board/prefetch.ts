"use client";

import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";
import { membersOptions } from "@/features/members/queries";
import { projectQueryOptions } from "@/features/projects/queries";
import { boardTasksOptions } from "@/features/tasks/queries";
import type { ID } from "@/types/api";

/**
 * Starts the three board queries of a project (PERF-17, design decision 1).
 * `prefetchQuery` respects `staleTime` and dedupes, so fresh or in-flight data
 * is not requested again. `next/link` already prefetches the route code.
 */
export function prefetchBoard(queryClient: QueryClient, projectId: ID): void {
  void queryClient.prefetchQuery(projectQueryOptions(projectId));
  void queryClient.prefetchQuery(boardTasksOptions(projectId));
  void queryClient.prefetchQuery(membersOptions(projectId));
}

/**
 * The handler for a project link's `onPointerEnter` and `onFocus`: the board
 * data is often there before the click lands.
 */
export function usePrefetchBoard(projectId: ID): () => void {
  const queryClient = useQueryClient();
  return useCallback(
    () => prefetchBoard(queryClient, projectId),
    [queryClient, projectId],
  );
}
