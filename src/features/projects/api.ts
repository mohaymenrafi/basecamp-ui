import {
  createProject as createProjectRequest,
  deleteProject as deleteProjectRequest,
  getProject,
  listProjects,
  updateProject as updateProjectRequest,
} from "@/api/generated/sdk.gen";
import { toPage, unwrap } from "@/lib/api-client";
import type {
  ID,
  Page,
  Project,
  ProjectListItem,
  ProjectRole,
} from "@/types/api";

/** The API maximum. Paging through more is P2 (PRD 11.6). */
export const PROJECT_LIST_LIMIT = 100;

/** Every project where the user is a member, newest `createdAt` first. */
export async function fetchProjects(): Promise<Page<ProjectListItem>> {
  const result = await listProjects({ query: { limit: PROJECT_LIST_LIMIT } });
  return toPage(unwrap(result), "projects");
}

/**
 * One project, with the user's role in `myRole`. The API sends the role
 * beside the project (`{ project, role }`), so it is copied in here and the
 * detail has the same shape as a list item (PRD 12.1 rule 2).
 */
export async function fetchProject(projectId: ID): Promise<Project> {
  const { project, role } = unwrap(await getProject({ path: { projectId } }));
  return { ...project, myRole: role };
}

export interface CreateProjectInput {
  name: string;
  /** Omitted when empty. */
  description?: string;
}

/** Creates a project; the creator becomes its owner. Resolves to the new id and name. */
export async function createProject(
  input: CreateProjectInput,
): Promise<{ id: ID; name: string }> {
  return unwrap(await createProjectRequest({ body: input }));
}

export interface UpdateProjectInput {
  name: string;
  /** An empty string clears the description. */
  description: string;
}

/**
 * Renames or describes a project (PRD 13.4). The response is `{ project }`
 * with no role (BE-13), so the caller keeps the cached `myRole`.
 */
export async function updateProject(
  projectId: ID,
  input: UpdateProjectInput,
): Promise<Omit<Project, "myRole">> {
  const { project } = unwrap(
    await updateProjectRequest({ path: { projectId }, body: input }),
  );
  return project;
}

/** Deletes a project with its tasks, subtasks, notes and members (BE-14). */
export async function deleteProject(projectId: ID): Promise<void> {
  unwrap(await deleteProjectRequest({ path: { projectId } }));
}
