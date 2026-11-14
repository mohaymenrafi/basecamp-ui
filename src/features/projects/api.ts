import {
  createProject as createProjectRequest,
  getProject,
  listProjects,
} from "@/api/generated/sdk.gen";
import { toPage, unwrap } from "@/lib/api-client";
import type { ID, Page, Project, ProjectListItem } from "@/types/api";

/** The API maximum. Paging through more is P2 (PRD 11.6). */
export const PROJECT_LIST_LIMIT = 100;

/** Every project where the user is a member, newest `createdAt` first. */
export async function fetchProjects(): Promise<Page<ProjectListItem>> {
  const result = await listProjects({ query: { limit: PROJECT_LIST_LIMIT } });
  return toPage(unwrap(result), "projects");
}

export async function fetchProject(projectId: ID): Promise<Project> {
  return unwrap(await getProject({ path: { projectId } })).project;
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
