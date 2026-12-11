import { queryOptions } from "@tanstack/react-query";
import { isApiError } from "@/lib/api-error";
import { fetchMe } from "./api";
import { setSessionHint } from "./session-hint";

export const authKeys = {
  me: ["auth", "me"] as const,
};

/**
 * The current user. It changes only through auth actions, so it never goes
 * stale. Each answer also updates the session hint for `/login` and `/register`.
 */
export const meQueryOptions = queryOptions({
  queryKey: authKeys.me,
  queryFn: async ({ meta }) => {
    try {
      const user = await fetchMe({ silentAuth: meta?.silentAuth });
      setSessionHint(true);
      return user;
    } catch (error) {
      if (isApiError(error) && error.status === 401) setSessionHint(false);
      throw error;
    }
  },
  staleTime: Infinity,
});
