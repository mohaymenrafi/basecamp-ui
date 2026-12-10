"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { notify } from "@/lib/notify";
import type { ID } from "@/types/api";
import { addMember, type AddMemberInput } from "./api";
import { memberKeys } from "./queries";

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
