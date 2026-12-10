"use client";

import { Trash2Icon } from "lucide-react";
import { useId, useRef, useState } from "react";
import { ConfirmDialog } from "@/components/feedback/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Project } from "@/types/api";
import { useDeleteProject } from "../mutations";
import { SettingsSection } from "@/components/layout/settings-section";

/**
 * True only for the exact project name: no trimming and no case folding
 * (PRD 11.13, design decision 2).
 */
export function confirmsProjectName(typed: string, name: string): boolean {
  return typed === name;
}

/** The danger zone (PRD 11.13, design decision 3). Red only here and in the dialog. */
export function DangerZone({ project }: { project: Project }) {
  return (
    <SettingsSection
      title="Danger zone"
      description="Deleting a project removes it for every member."
      tone="danger"
    >
      <div>
        <DeleteProjectDialog project={project} />
      </div>
    </SettingsSection>
  );
}

/**
 * "Delete project" with a typed confirmation. The red button stays disabled
 * until the typed text is the project name, so focus starts in the input
 * and Enter cannot delete by accident.
 */
function DeleteProjectDialog({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const [typed, setTyped] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const inputId = useId();
  const deleteProject = useDeleteProject(project.id);
  const matches = confirmsProjectName(typed, project.name);

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setTyped("");
      }}
      title="Delete this project?"
      description="This deletes the project, its tasks, its subtasks, and its notes. Members lose access at once. You cannot undo this."
      actionLabel="Delete project"
      actionDisabled={!matches}
      initialFocus={inputRef}
      onConfirm={() => {
        if (matches) deleteProject.mutate();
      }}
      trigger={
        <Button variant="danger-ghost" loading={deleteProject.isPending}>
          <Trash2Icon aria-hidden="true" data-icon="inline-start" />
          Delete project
        </Button>
      }
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={inputId} className="block">
          Type <span className="font-semibold">{project.name}</span> to confirm
        </Label>
        <Input
          ref={inputRef}
          id={inputId}
          value={typed}
          onChange={(event) => setTyped(event.target.value)}
          type="text"
          autoComplete="off"
          spellCheck={false}
        />
      </div>
    </ConfirmDialog>
  );
}
