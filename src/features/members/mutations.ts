"use client";

import {
  type QueryClient,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";
import { taskKeys } from "@/features/tasks/queries";
import { isApiError } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { showMutationError } from "@/lib/query-client";
import type { ID, Member } from "@/types/api";
import {
  type AddableRole,
  addMember,
  type AddMemberInput,
  removeMember,
  updateMemberRole,
} from "./api";
import { withMemberRole, withoutMember } from "./cache";
import { memberKeys } from "./queries";

/** The remove toast (member-management spec). */
export const MEMBER_REMOVED_MESSAGE = "Member removed.";

/**
 * Add a member (FR-MEM-04, design decision 2). No optimistic update: on 201
 * the members list refetches and a toast confirms. The dialog shows every
 * error itself.
 */
export function useAddMember(projectId: ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: AddMemberInput) => addMember(projectId, input),
    meta: { handlesErrors: true },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: memberKeys.list(projectId),
      });
      notify.success("Member added.");
    },
  });
}

/**
 * The error toast for a role change or remove (PRD 17.1). Network, 403, 429
 * and 5xx follow the global rules; a 403 also refreshes the role (12.1 rule
 * 4). Any other 4xx (a 404 for a member who already left) shows the API
 * message, and the members refetch.
 */
function showMemberError(
  queryClient: QueryClient,
  projectId: ID,
  error: unknown,
): void {
  if (
    isApiError(error) &&
    error.status >= 400 &&
    error.status < 500 &&
    error.status !== 403 &&
    error.status !== 429
  ) {
    notify.error(error.message);
    void queryClient.invalidateQueries({
      queryKey: memberKeys.list(projectId),
    });
    return;
  }
  showMutationError(queryClient, error, projectId);
}

/**
 * Writes the members list at once and returns the list from before, for the
 * revert. A fetch in flight is cancelled first, so it cannot overwrite the
 * change.
 */
async function writeMembers(
  queryClient: QueryClient,
  projectId: ID,
  update: (members: Member[]) => Member[],
): Promise<Member[] | undefined> {
  const queryKey = memberKeys.list(projectId);
  await queryClient.cancelQueries({ queryKey, exact: true });
  const previous = queryClient.getQueryData<Member[]>(queryKey);
  if (previous) queryClient.setQueryData(queryKey, update(previous));
  return previous;
}

function restoreMembers(
  queryClient: QueryClient,
  projectId: ID,
  previous: Member[] | undefined,
): void {
  if (previous) queryClient.setQueryData(memberKeys.list(projectId), previous);
}

export interface UpdateMemberRoleVariables {
  /** `member.user.id`, never the membership `member.id` (FR-MEM-08). */
  userId: ID;
  role: AddableRole;
}

/**
 * Change a role (FR-MEM-05, PRD 14.3, design decision 2). Optimistic: the
 * select shows the new role at once. A failure puts the old role back and
 * shows a toast. The members refetch when it settles.
 */
export function useUpdateMemberRole(projectId: ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ userId, role }: UpdateMemberRoleVariables) =>
      updateMemberRole(projectId, userId, role),
    meta: { handlesErrors: true, projectId },
    onMutate: async ({ userId, role }) => ({
      previous: await writeMembers(queryClient, projectId, (members) =>
        withMemberRole(members, userId, role),
      ),
    }),
    onError: (error, _variables, context) => {
      restoreMembers(queryClient, projectId, context?.previous);
      showMemberError(queryClient, projectId, error);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: memberKeys.list(projectId) }),
  });
}

/**
 * Remove a member (FR-MEM-06, PRD 14.3, design decision 2). Optimistic: the
 * row leaves at once and comes back on failure. On success the members and
 * every task query refetch, because the backend unassigns the member's tasks
 * (BE-14).
 */
export function useRemoveMember(projectId: ID) {
  const queryClient = useQueryClient();

  return useMutation({
    /** `userId` is `member.user.id`, never the membership `member.id`. */
    mutationFn: (userId: ID) => removeMember(projectId, userId),
    meta: { handlesErrors: true, projectId },
    onMutate: async (userId) => ({
      previous: await writeMembers(queryClient, projectId, (members) =>
        withoutMember(members, userId),
      ),
    }),
    onError: (error, _userId, context) => {
      restoreMembers(queryClient, projectId, context?.previous);
      showMemberError(queryClient, projectId, error);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({
        queryKey: memberKeys.list(projectId),
      });
      void queryClient.invalidateQueries({ queryKey: taskKeys.all(projectId) });
      notify.success(MEMBER_REMOVED_MESSAGE);
    },
  });
}
