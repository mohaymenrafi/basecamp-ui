import {
  addMember as addMemberRequest,
  listMembers,
} from "@/api/generated/sdk.gen";
import { unwrap } from "@/lib/api-client";
import type { ID, Member } from "@/types/api";

/** Every member of a project, with the populated user. Not paginated. */
export async function fetchMembers(projectId: ID): Promise<Member[]> {
  const { members } = unwrap(await listMembers({ path: { projectId } }));
  return members;
}

/** The roles a member can be added with. Nobody adds an owner (FR-MEM-07). */
export type AddableRole = "admin" | "member";

export interface AddMemberInput {
  email: string;
  role: AddableRole;
}

/** Add a registered user by email (PRD 13.4). Returns the membership id. */
export async function addMember(
  projectId: ID,
  input: AddMemberInput,
): Promise<{ id: ID }> {
  return unwrap(await addMemberRequest({ path: { projectId }, body: input }));
}
