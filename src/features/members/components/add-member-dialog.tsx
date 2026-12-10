"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { UserPlusIcon } from "lucide-react";
import { useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Field, FormError } from "@/features/auth/components/form-parts";
import { applyServerErrors, isApiError } from "@/lib/api-error";
import { showMutationError } from "@/lib/query-client";
import type { ID } from "@/types/api";
import { useAddMember } from "../mutations";
import {
  ADDABLE_ROLES,
  addMemberEmailError,
  addMemberSchema,
  type AddMemberOutput,
  type AddMemberValues,
} from "../schemas";
import { ROLE_LABEL } from "./role-badge";

/** Marks "Add member", which takes focus when a removed row's button is gone. */
export const ADD_MEMBER_FOCUS_ATTRIBUTE = "data-add-member";

/**
 * "Add member" and its dialog (FR-MEM-03). The caller shows it only when
 * `can(role, "member.add")`. The trigger is a `DialogTrigger`, so Radix
 * returns focus to it when the dialog closes.
 */
export function AddMemberDialog({ projectId }: { projectId: ID }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button {...{ [ADD_MEMBER_FOCUS_ATTRIBUTE]: "" }}>
          <UserPlusIcon data-icon="inline-start" aria-hidden="true" />
          Add member
        </Button>
      </DialogTrigger>
      {/* The form lives in the content, which unmounts on close, so it resets. */}
      <DialogContent aria-describedby={undefined}>
        <AddMemberForm projectId={projectId} onAdded={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function AddMemberForm({
  projectId,
  onAdded,
}: {
  projectId: ID;
  onAdded: () => void;
}) {
  const queryClient = useQueryClient();
  const roleId = useId();
  const form = useForm<AddMemberValues, unknown, AddMemberOutput>({
    resolver: zodResolver(addMemberSchema),
    mode: "onTouched",
    defaultValues: { email: "", role: "member" },
  });
  const { errors } = form.formState;
  const addMember = useAddMember(projectId);

  const onSubmit = form.handleSubmit((values) => {
    addMember.mutate(values, {
      onSuccess: onAdded,
      onError: (error) => {
        // 404 and 409 have screen copy on the Email field (FR-MEM-04).
        const emailError = addMemberEmailError(error);
        if (emailError) {
          form.setError(
            "email",
            { type: "server", message: emailError },
            { shouldFocus: true },
          );
          return;
        }
        // Network, 403, 429 and 5xx follow the global rules (PRD 17.1).
        const status = isApiError(error) ? error.status : 0;
        if (status === 0 || status === 403 || status === 429 || status >= 500) {
          showMutationError(queryClient, error, projectId);
          return;
        }
        applyServerErrors(form, error);
      },
    });
  });

  return (
    <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Add member</DialogTitle>
      </DialogHeader>
      <div className="flex flex-col gap-4">
        <Field label="Email" error={errors.email?.message}>
          {(control) => (
            <Input
              {...control}
              {...form.register("email")}
              type="email"
              autoComplete="off"
              spellCheck={false}
              autoFocus
            />
          )}
        </Field>
        <div className="flex flex-col gap-1.5">
          <Label htmlFor={roleId}>Role</Label>
          <Controller
            control={form.control}
            name="role"
            render={({ field }) => (
              <Select
                name={field.name}
                value={field.value}
                onValueChange={field.onChange}
              >
                <SelectTrigger
                  id={roleId}
                  ref={field.ref}
                  onBlur={field.onBlur}
                  className="w-full"
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {/* Never "Owner" (FR-MEM-07). */}
                  {ADDABLE_ROLES.map((role) => (
                    <SelectItem key={role} value={role}>
                      {ROLE_LABEL[role]}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          />
        </div>
      </div>
      <div>
        <FormError message={errors.root?.server?.message} />
        <DialogFooter>
          <DialogClose asChild>
            <Button type="button" variant="ghost">
              Cancel
            </Button>
          </DialogClose>
          <Button type="submit" loading={addMember.isPending}>
            Add member
          </Button>
        </DialogFooter>
      </div>
    </form>
  );
}
