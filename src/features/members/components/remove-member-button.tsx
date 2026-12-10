"use client";

import { UserMinusIcon } from "lucide-react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { can } from "@/lib/permissions";
import type { Member } from "@/types/api";
import { useRemoveMember } from "../mutations";
import { ADD_MEMBER_FOCUS_ATTRIBUTE } from "./add-member-dialog";
import { targetContext, useMembersViewer } from "./members-viewer";

/**
 * The Actions cell (FR-MEM-06, design decision 3): "Remove" when the viewer
 * may remove this member, so never on the owner's or the viewer's own row.
 */
export function ActionsCell({ member }: { member: Member }) {
  const viewer = useMembersViewer();
  if (!can(viewer.role, "member.remove", targetContext(viewer, member))) {
    return null;
  }
  return <RemoveMemberButton member={member} />;
}

/**
 * A quiet `danger-ghost` button. On fine pointers it shows on row hover and
 * on focus in the row; only its opacity changes, so it stays in the tab
 * order. On touch it always shows.
 */
function RemoveMemberButton({ member }: { member: Member }) {
  const { projectId, projectName } = useMembersViewer();
  const removeMember = useRemoveMember(projectId);
  const { username } = member.user;

  return (
    <ConfirmDialog
      title={`Remove ${username} from ${projectName}?`}
      description="They lose access at once."
      actionLabel="Remove member"
      onConfirm={() => removeMember.mutate(member.user.id)}
      onCloseAutoFocus={(event) => {
        // The row is gone after a confirm, so its button cannot take focus
        // back: "Add member" takes it instead.
        if (triggerOf(member)) return;
        event.preventDefault();
        document
          .querySelector<HTMLElement>(`[${ADD_MEMBER_FOCUS_ATTRIBUTE}]`)
          ?.focus();
      }}
      trigger={
        <Button
          variant="danger-ghost"
          size="sm"
          data-remove-member={member.user.id}
          aria-label={`Remove ${username}`}
          className="opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100"
        >
          <UserMinusIcon aria-hidden="true" data-icon="inline-start" />
          Remove
        </Button>
      }
    />
  );
}

function triggerOf(member: Member): HTMLElement | null {
  return document.querySelector(`[data-remove-member="${member.user.id}"]`);
}
