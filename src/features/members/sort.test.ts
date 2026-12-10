import { describe, expect, it } from "vitest";
import type { Member, ProjectRole } from "@/types/api";
import { selectSortedMembers } from "./sort";

function member(username: string, role: ProjectRole): Member {
  return {
    id: `m-${username}`,
    projectId: "p1",
    userId: `u-${username}`,
    role,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    user: {
      id: `u-${username}`,
      username,
      email: `${username}@example.com`,
      avatar: {},
    },
  };
}

const usernames = (members: Member[]) => members.map((m) => m.user.username);

describe("selectSortedMembers", () => {
  it("puts the owner first, then admins, then members, by username", () => {
    const members = [
      member("cat", "member"),
      member("bob", "admin"),
      member("zed", "owner"),
      member("amy", "admin"),
    ];
    expect(usernames(selectSortedMembers(members))).toEqual([
      "zed",
      "amy",
      "bob",
      "cat",
    ]);
  });

  it("sorts by username inside the member group", () => {
    const members = [
      member("yan", "member"),
      member("ana", "member"),
      member("lee", "member"),
    ];
    expect(usernames(selectSortedMembers(members))).toEqual([
      "ana",
      "lee",
      "yan",
    ]);
  });

  it("does not change the cached array", () => {
    const members = [member("b", "member"), member("a", "owner")];
    selectSortedMembers(members);
    expect(usernames(members)).toEqual(["b", "a"]);
  });
});
