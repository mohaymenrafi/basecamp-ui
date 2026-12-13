"use client";

import type { UseQueryResult } from "@tanstack/react-query";
import { isApiError } from "@/lib/api-error";
import { DelayedSkeleton } from "./delayed-skeleton";
import { ErrorState } from "./error-state";
import { ForbiddenState } from "./forbidden-state";
import { NotFoundState } from "./not-found-state";

type QueryBoundaryProps<T> = {
  query: Pick<
    UseQueryResult<T>,
    "status" | "data" | "error" | "refetch" | "isRefetching"
  >;
  /** A skeleton with the size of the content (PERF-30). Shown after 200 ms. */
  skeleton: React.ReactNode;
  /** Classes for the skeleton wrapper, for example to fill a flex column. */
  skeletonClassName?: string;
  /** Classes for the error states: a page-level boundary adds the gutters. */
  stateClassName?: string;
  /** The screen-specific 404 title. */
  notFoundTitle: string;
  /**
   * How a 403 looks. Project routes pass `"not-found"`, so a non-member sees
   * the not found state (PRD 12.1 rule 5).
   */
  forbidden?: "forbidden" | "not-found";
  children: (data: T) => React.ReactNode;
};

/**
 * Turns a page query's state into the right shared state (PRD 17.1, 17.2).
 * Decisions use `status`, never the message.
 */
export function QueryBoundary<T>({
  query,
  skeleton,
  skeletonClassName,
  stateClassName,
  notFoundTitle,
  forbidden = "forbidden",
  children,
}: QueryBoundaryProps<T>) {
  if (query.status === "pending") {
    return (
      <DelayedSkeleton className={skeletonClassName}>
        {skeleton}
      </DelayedSkeleton>
    );
  }

  if (query.status === "error") {
    const status = isApiError(query.error) ? query.error.status : undefined;
    // The route guard owns a lost session and is about to go to /login, so
    // keep the skeleton instead of flashing an error state.
    if (status === 401) {
      return (
        <DelayedSkeleton className={skeletonClassName}>
          {skeleton}
        </DelayedSkeleton>
      );
    }
    if (status === 403) {
      return forbidden === "not-found" ? (
        <NotFoundState title={notFoundTitle} className={stateClassName} />
      ) : (
        <ForbiddenState className={stateClassName} />
      );
    }
    if (status === 404) {
      return <NotFoundState title={notFoundTitle} className={stateClassName} />;
    }
    return (
      <ErrorState
        message={query.error?.message}
        onRetry={() => void query.refetch()}
        retrying={query.isRefetching}
        className={stateClassName}
      />
    );
  }

  return <>{children(query.data as T)}</>;
}
