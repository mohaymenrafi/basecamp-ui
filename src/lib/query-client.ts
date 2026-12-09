import { MutationCache, QueryClient } from "@tanstack/react-query";
import { ApiError, NETWORK_ERROR_MESSAGE } from "@/lib/api-error";
import { notify } from "@/lib/notify";

declare module "@tanstack/react-query" {
  interface Register {
    queryMeta: {
      /** A session probe: a failed refresh does not emit "session ended". */
      silentAuth?: boolean;
    };
    mutationMeta: {
      /** The mutation shows its own error UI; skip the global toast. */
      handlesErrors?: boolean;
      /** The project the mutation belongs to; a 403 refetches its role data. */
      projectId?: string;
    };
  }
}

/** Mutation error copy (PRD 17.1). */
export const MUTATION_ERROR_COPY = {
  network: NETWORK_ERROR_MESSAGE,
  forbidden: "You do not have permission to do this.",
  rateLimited: "Too many requests. Wait one minute and try again.",
  server: "Something went wrong. Try again.",
} as const;

const MAX_RETRIES = 2;

/** Network errors and 5xx may pass on a retry; a 4xx will not (PRD 14.1). */
export function isRetryable(error: unknown): boolean {
  return (
    error instanceof ApiError && (error.status === 0 || error.status >= 500)
  );
}

/** PRD 14.1 defaults plus the global mutation error feedback (PRD 17.1). */
export function makeQueryClient(): QueryClient {
  const queryClient: QueryClient = new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        gcTime: 5 * 60_000,
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        retry: (failureCount, error) =>
          isRetryable(error) && failureCount < MAX_RETRIES,
      },
    },
    mutationCache: new MutationCache({
      onError: (error, _variables, _result, mutation) => {
        if (mutation.meta?.handlesErrors) return;
        showMutationError(queryClient, error, mutation.meta?.projectId);
      },
    }),
  });
  return queryClient;
}

/**
 * The global mutation error feedback (PRD 17.1). A mutation with
 * `meta.handlesErrors` may call it for the errors it does not handle itself.
 */
export function showMutationError(
  queryClient: QueryClient,
  error: unknown,
  projectId?: string,
): void {
  if (!(error instanceof ApiError)) {
    notify.error(MUTATION_ERROR_COPY.server);
    return;
  }

  if (error.status === 0) {
    notify.error(MUTATION_ERROR_COPY.network);
  } else if (error.status === 403 && error.code !== "EMAIL_NOT_VERIFIED") {
    notify.error(MUTATION_ERROR_COPY.forbidden);
    // The role may have changed: refetch the project and its members
    // (PRD 12.1 rule 4). The project key prefix covers the members key.
    if (projectId) {
      void queryClient.invalidateQueries({ queryKey: ["projects", projectId] });
    }
  } else if (error.status === 429) {
    notify.error(MUTATION_ERROR_COPY.rateLimited);
  } else if (error.status >= 500) {
    notify.error(MUTATION_ERROR_COPY.server);
  }
}

/** A 403 that the global handler owns: permission copy plus a role refresh. */
export function isForbidden(error: unknown): boolean {
  return (
    error instanceof ApiError &&
    error.status === 403 &&
    error.code !== "EMAIL_NOT_VERIFIED"
  );
}
