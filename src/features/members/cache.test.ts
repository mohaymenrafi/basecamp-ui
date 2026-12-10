import { describe, expect, it } from "vitest";
import type { Member, ProjectRole } from "@/types/api";
import { withMemberRole, withoutMember } from "./cache";

// The membership id and the user id differ, as they do in the API.
function member(name: string, role: ProjectRole): Member {
  return {
    id: `membership-${name}`,
    projectId: "p1",
    userId: `user-${name}`,
    role,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    user: {
      id: `user-${name}`,
      username: name,
      email: `${name}@example.com`,
      avatar: {},
    },
  };
}

const members = [member("zed", "owner"), member("amy", "member")];

describe("withMemberRole", () => {
  it("changes the role of the member with that user id", () => {
    const next = withMemberRole(members, "user-amy", "admin");
    expect(next.map((m) => m.role)).toEqual(["owner", "admin"]);
    expect(members[1]?.role).toBe("member");
  });

  it("does not match on the membership id", () => {
    expect(withMemberRole(members, "membership-amy", "admin")).toBe(members);
  });
});

describe("withoutMember", () => {
  it("removes the member with that user id", () => {
    expect(withoutMember(members, "user-amy").map((m) => m.user.id)).toEqual([
      "user-zed",
    ]);
    expect(members).toHaveLength(2);
  });

  it("does not match on the membership id", () => {
    expect(withoutMember(members, "membership-amy")).toBe(members);
  });
});
