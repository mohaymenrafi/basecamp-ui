import type { ID, Member, ProjectRole } from "@/types/api";

/**
 * The members list with one member's role changed. `userId` is
 * `member.user.id`. Returns the same array when nobody matches.
 */
export function withMemberRole(
  members: Member[],
  userId: ID,
  role: ProjectRole,
): Member[] {
  if (!members.some((member) => member.user.id === userId)) return members;
  return members.map((member) =>
    member.user.id === userId ? { ...member, role } : member,
  );
}

/** The members list without one member. `userId` is `member.user.id`. */
export function withoutMember(members: Member[], userId: ID): Member[] {
  const next = members.filter((member) => member.user.id !== userId);
  return next.length === members.length ? members : next;
}
