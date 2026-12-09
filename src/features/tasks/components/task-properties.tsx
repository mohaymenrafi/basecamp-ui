"use client";

import { useQuery } from "@tanstack/react-query";
import { useId } from "react";
import { Blaze } from "@/components/blaze";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { UserAvatar } from "@/components/user-avatar";
import { BOARD_STATUSES, STATUS_LABEL } from "@/features/board/columns";
import { membersOptions } from "@/features/members/queries";
import { formatDate, formatRelative } from "@/lib/format";
import type { ID, Member, TaskStatus, UserSummary } from "@/types/api";
import { TASK_SAVE_ERROR, useUpdateTask } from "../mutations";
import type { DrawerTask } from "../queries";
import { useDrawerTask, useTaskDrawer } from "./task-drawer-context";

/** Radix Select items cannot have an empty value. */
const UNASSIGNED = "unassigned";

/**
 * Inline selects (design decision 6): no key shape at rest, `fill-hover` on
 * hover and `fill-selected` while open. The value and chevron mark them as
 * controls.
 */
const INLINE_TRIGGER =
  "h-7 w-auto max-w-full min-w-0 gap-1.5 bg-transparent px-2 shadow-none hover:bg-fill-hover data-[state=open]:bg-fill-selected data-[state=open]:shadow-none pointer-coarse:h-10 pointer-coarse:text-body";

/** A 36 px row: a 96 px label column and the control. */
function PropertyRow({
  label,
  labelId,
  children,
}: {
  label: string;
  labelId: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-9 items-center gap-2">
      <span id={labelId} className="w-24 shrink-0 text-small text-ink-muted">
        {label}
      </span>
      <div className="-ml-2 flex min-w-0 flex-1">{children}</div>
    </div>
  );
}

function selectStatus(task: DrawerTask): TaskStatus {
  return task.status;
}

/** The status select, controlled. View mode saves on change; create mode keeps it in the form. */
export function StatusPicker({
  value,
  onChange,
  disabled,
}: {
  value: TaskStatus;
  onChange: (status: TaskStatus) => void;
  disabled?: boolean;
}) {
  const labelId = useId();
  return (
    <PropertyRow label="Status" labelId={labelId}>
      <Select
        value={value}
        disabled={disabled}
        onValueChange={(next) => {
          if (next !== value) onChange(next as TaskStatus);
        }}
      >
        <SelectTrigger aria-labelledby={labelId} className={INLINE_TRIGGER}>
          <SelectValue>
            <Blaze status={value} />
            <span className="truncate">{STATUS_LABEL[value]}</span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent align="start">
          {BOARD_STATUSES.map((option) => (
            <SelectItem key={option} value={option}>
              <Blaze status={option} size="sm" />
              {STATUS_LABEL[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </PropertyRow>
  );
}

/** Status (FR-TASK-02): saves at once; the card moves column at once. */
export function TaskStatusSelect() {
  const { projectId, taskId, canEdit } = useTaskDrawer();
  const { data: status } = useDrawerTask(selectStatus);
  const updateTask = useUpdateTask(projectId);
  if (!status) return null;

  return (
    <StatusPicker
      value={status}
      disabled={!canEdit}
      onChange={(next) =>
        updateTask.mutate({ taskId, patch: { status: next } })
      }
    />
  );
}

function selectAssignee(task: DrawerTask): UserSummary | null {
  return task.assignedTo;
}

function displayName(user: Pick<UserSummary, "fullname" | "username">) {
  return user.fullname?.trim() || user.username;
}

function toUserSummary(member: Member): UserSummary {
  const { id, username, fullname, avatar } = member.user;
  return { id, username, fullname, avatar };
}

/**
 * The assignee select, controlled: "Unassigned" and the project members
 * (FR-TASK-03). `onChange` gets the member, or `null` for "Unassigned".
 */
export function AssigneePicker({
  projectId,
  value,
  onChange,
  disabled,
}: {
  projectId: ID;
  value: UserSummary | null;
  onChange: (assignee: UserSummary | null) => void;
  disabled?: boolean;
}) {
  const { data: members = [] } = useQuery(membersOptions(projectId));
  const labelId = useId();
  const current = value?.id ?? UNASSIGNED;

  return (
    <PropertyRow label="Assignee" labelId={labelId}>
      <Select
        value={current}
        disabled={disabled}
        onValueChange={(next) => {
          if (next === current) return;
          if (next === UNASSIGNED) {
            onChange(null);
            return;
          }
          const member = members.find((m) => m.user.id === next);
          if (member) onChange(toUserSummary(member));
        }}
      >
        <SelectTrigger aria-labelledby={labelId} className={INLINE_TRIGGER}>
          {/* The current assignee shows even before the members load, or
              after they left the project. */}
          <SelectValue>
            <UserAvatar user={value} size={20} />
            <span className="truncate">
              {value ? displayName(value) : "Unassigned"}
            </span>
          </SelectValue>
        </SelectTrigger>
        <SelectContent align="start" className="max-w-80">
          <SelectItem value={UNASSIGNED}>
            <UserAvatar user={null} size={20} />
            Unassigned
          </SelectItem>
          {members.length > 0 ? <SelectSeparator /> : null}
          {members.map((member) => (
            <SelectItem key={member.user.id} value={member.user.id}>
              <UserAvatar user={member.user} size={20} />
              <span className="truncate">{displayName(member.user)}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </PropertyRow>
  );
}

/**
 * Assignee (FR-TASK-02, FR-TASK-03): the project members and "Unassigned",
 * which sends `assignedTo: null`. Saves at once with an optimistic update.
 */
export function TaskAssigneeSelect() {
  const { projectId, taskId, canEdit } = useTaskDrawer();
  const { data: assignee } = useDrawerTask(selectAssignee);
  const updateTask = useUpdateTask(projectId);
  if (assignee === undefined) return null;

  return (
    <AssigneePicker
      projectId={projectId}
      value={assignee}
      disabled={!canEdit}
      onChange={(next) =>
        updateTask.mutate({
          taskId,
          patch: { assignedTo: next?.id ?? null },
          optimistic: { assignedTo: next },
          errorMessage: TASK_SAVE_ERROR,
        })
      }
    />
  );
}

interface Meta {
  author: string;
  createdAt: string;
  updatedAt: string;
}

function selectMeta(task: DrawerTask): Meta {
  return {
    author: task.createdBy.username,
    createdAt: task.createdAt,
    updatedAt: task.updatedAt,
  };
}

/**
 * "Created by rafi, 3 days ago" and "Updated 2 hours ago" (PRD 11.10). The
 * API always populates `createdBy`, also for a former member.
 */
export function TaskMeta() {
  const { data: meta } = useDrawerTask(selectMeta);
  if (!meta) return null;

  return (
    <div className="flex flex-col gap-0.5 text-caption text-ink-muted">
      <p className="wrap-anywhere">
        Created by {meta.author},{" "}
        <time dateTime={meta.createdAt} title={formatDate(meta.createdAt)}>
          {formatRelative(meta.createdAt)}
        </time>
      </p>
      <p>
        Updated{" "}
        <time dateTime={meta.updatedAt} title={formatDate(meta.updatedAt)}>
          {formatRelative(meta.updatedAt)}
        </time>
      </p>
    </div>
  );
}
