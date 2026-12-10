import type { Member, ProjectRole } from "@/types/api";

const ROLE_RANK: Record<ProjectRole, number> = {
  owner: 0,
  admin: 1,
  member: 2,
};

function compareMembers(a: Member, b: Member): number {
  return (
    ROLE_RANK[a.role] - ROLE_RANK[b.role] ||
    a.user.username.localeCompare(b.user.username)
  );
}

/**
 * Owner first, then admins, then members; by username inside each group
 * (FR-MEM-01). Defined at module level so the query `select` keeps its result
 * until the data changes.
 */
export function selectSortedMembers(members: Member[]): Member[] {
  return [...members].sort(compareMembers);
}
