import {
  addMember as addMemberRequest,
  listMembers,
  removeMember as removeMemberRequest,
  updateMember as updateMemberRequest,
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

/** Change a role (PRD 13.4). `userId` is `member.user.id` (FR-MEM-08). */
export async function updateMemberRole(
  projectId: ID,
  userId: ID,
  role: AddableRole,
): Promise<void> {
  unwrap(
    await updateMemberRequest({ path: { projectId, userId }, body: { role } }),
  );
}

/** Remove a member (PRD 13.4). `userId` is `member.user.id` (FR-MEM-08). */
export async function removeMember(projectId: ID, userId: ID): Promise<void> {
  unwrap(await removeMemberRequest({ path: { projectId, userId } }));
}
