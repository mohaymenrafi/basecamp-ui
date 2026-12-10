"use client";

import { createContext, use } from "react";
import type { ID, Member, ProjectRole } from "@/types/api";

/** Who looks at the members table, for the Role and Actions cells. */
export interface MembersViewer {
  projectId: ID;
  projectName: string;
  /** The viewer's role in the project. */
  role: ProjectRole;
  currentUserId: ID | undefined;
}

const MembersViewerContext = createContext<MembersViewer | null>(null);

export const MembersViewerProvider = MembersViewerContext;

export function useMembersViewer(): MembersViewer {
  const viewer = use(MembersViewerContext);
  if (!viewer) {
    throw new Error("useMembersViewer needs <MembersViewerProvider>.");
  }
  return viewer;
}

/**
 * The `can()` context for a row (PRD 12.2). The target is the user, so it is
 * `member.user.id`, not the membership id.
 */
export function targetContext(viewer: MembersViewer, member: Member) {
  return {
    targetRole: member.role,
    targetUserId: member.user.id,
    currentUserId: viewer.currentUserId,
  };
}
