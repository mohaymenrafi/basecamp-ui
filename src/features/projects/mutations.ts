"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { notify } from "@/lib/notify";
import type { ID } from "@/types/api";
import { createProject, type CreateProjectInput } from "./api";
import { projectKeys } from "./queries";

export function projectBoardPath(projectId: ID): Route {
  return `/projects/${projectId}/board` as Route;
}

/**
 * Create a project (PRD 11.7, design decision 3): refresh the list, go to the
 * new board and confirm with a toast. The dialog shows every error itself.
 */
export function useCreateProject() {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: (input: CreateProjectInput) => createProject(input),
    meta: { handlesErrors: true },
    onSuccess: ({ id }) => {
      void queryClient.invalidateQueries({ queryKey: projectKeys.all });
      router.push(projectBoardPath(id));
      notify.success("Project created.");
    },
  });
}
