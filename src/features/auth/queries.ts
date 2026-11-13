import { queryOptions } from "@tanstack/react-query";
import { fetchMe } from "./api";

export const authKeys = {
  me: ["auth", "me"] as const,
};

/** The current user. It changes only through auth actions, so it never goes stale. */
export const meQueryOptions = queryOptions({
  queryKey: authKeys.me,
  queryFn: ({ meta }) => fetchMe({ silentAuth: meta?.silentAuth }),
  staleTime: Infinity,
});
