import {
  createProject as createProjectRequest,
  getProject,
  listProjects,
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
  // The OpenAPI spec still documents `project.myRole`; the API sends `role`.
  const { project, role } = unwrap(
    await getProject({ path: { projectId } }),
  ) as { project: Project; role: ProjectRole };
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
