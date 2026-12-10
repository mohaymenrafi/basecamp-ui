"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Route } from "next";
import { useRouter } from "next/navigation";
import { isApiError } from "@/lib/api-error";
import { notify } from "@/lib/notify";
import { showMutationError } from "@/lib/query-client";
import type { ID, Project } from "@/types/api";
import {
  createProject,
  type CreateProjectInput,
  deleteProject,
  updateProject,
  type UpdateProjectInput,
} from "./api";
import { mergeUpdatedProject, removeProjectQueries } from "./cache";
import { projectKeys } from "./queries";

const PROJECTS_PATH = "/projects" as Route;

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

/** Toasts (PRD 11.13, project-settings spec). */
export const PROJECT_SAVED_MESSAGE = "Changes saved.";
export const PROJECT_DELETED_MESSAGE = "Project deleted.";

/**
 * Rename or describe a project (PRD 11.13, 14.3, design decision 1). Not
 * optimistic. The response is merged over the cached project, keeping the
 * cached `myRole`, and the list refetches for the sidebar and the grid. Only
 * the list key: a prefix invalidation would refetch every project query. The
 * form shows every error itself.
 */
export function useUpdateProject(projectId: ID) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: UpdateProjectInput) => updateProject(projectId, input),
    meta: { handlesErrors: true, projectId },
    onSuccess: (project) => {
      queryClient.setQueryData<Project>(
        projectKeys.detail(projectId),
        (cached) => (cached ? mergeUpdatedProject(cached, project) : cached),
      );
      void queryClient.invalidateQueries({
        queryKey: projectKeys.list(),
        exact: true,
      });
      notify.success(PROJECT_SAVED_MESSAGE);
    },
  });
}

/**
 * Delete a project (PRD 11.13, 14.3, design decision 2). On success the app
 * goes to `/projects` first, so the settings page never shows the not found
 * state. The project's queries go once the pages stop reading them, and the
 * list refetches. Network, 403, 429 and 5xx follow the global rules (a 403 refreshes the
 * role); any other 4xx shows the API message.
 */
export function useDeleteProject(projectId: ID) {
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: () => deleteProject(projectId),
    meta: { handlesErrors: true, projectId },
    onError: (error) => {
      // A 4xx the global rules leave silent (a 404: deleted already).
      if (
        isApiError(error) &&
        error.status >= 400 &&
        error.status < 500 &&
        error.status !== 403 &&
        error.status !== 429
      ) {
        notify.error(error.message);
        return;
      }
      showMutationError(queryClient, error, projectId);
    },
    onSuccess: () => {
      router.replace(PROJECTS_PATH);
      removeProjectQueries(queryClient, projectId);
      void queryClient.invalidateQueries({
        queryKey: projectKeys.list(),
        exact: true,
      });
      notify.success(PROJECT_DELETED_MESSAGE);
    },
  });
}
