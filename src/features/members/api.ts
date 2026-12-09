import { listMembers } from "@/api/generated/sdk.gen";
import { unwrap } from "@/lib/api-client";
import type { ID, Member } from "@/types/api";

/** Every member of a project, with the populated user. Not paginated. */
export async function fetchMembers(projectId: ID): Promise<Member[]> {
  const { members } = unwrap(await listMembers({ path: { projectId } }));
  return members;
}
