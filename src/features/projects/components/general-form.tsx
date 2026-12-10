"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FormError } from "@/features/auth/components/form-parts";
import { applyServerErrors, isApiError } from "@/lib/api-error";
import { showMutationError } from "@/lib/query-client";
import type { Project } from "@/types/api";
import { useUpdateProject } from "../mutations";
import {
  type CreateProjectOutput,
  type CreateProjectValues,
  PROJECT_MESSAGES,
  updateProjectSchema,
} from "../schemas";
import { SettingsSection } from "@/components/layout/settings-section";

/**
 * Name and Description (PRD 11.13, design decision 1). "Save changes" stays
 * disabled until a field changes. After a save the form takes the saved
 * values, so it is clean again.
 */
export function GeneralForm({ project }: { project: Project }) {
  const queryClient = useQueryClient();
  const form = useForm<CreateProjectValues, unknown, CreateProjectOutput>({
    resolver: zodResolver(updateProjectSchema),
    mode: "onTouched",
    defaultValues: {
      name: project.name,
      description: project.description ?? "",
    },
  });
  const { errors, isDirty } = form.formState;
  const updateProject = useUpdateProject(project.id);

  const onSubmit = form.handleSubmit((values) => {
    updateProject.mutate(values, {
      onSuccess: () => form.reset(values),
      onError: (error) => {
        const status = isApiError(error) ? error.status : 0;
        if (status === 409) {
          form.setError(
            "name",
            { type: "server", message: PROJECT_MESSAGES.duplicateName },
            { shouldFocus: true },
          );
          return;
        }
        // Network, 403, 429 and 5xx follow the global rules (PRD 17.1).
        if (status === 0 || status === 403 || status === 429 || status >= 500) {
          showMutationError(queryClient, error, project.id);
          return;
        }
        // A 422 has field errors; the 400 for a long description (BE-10) is a
        // string, so it shows as the form error.
        applyServerErrors(form, error);
      },
    });
  });

  return (
    <SettingsSection
      title="General"
      description="The project name and description that members see."
    >
      <form noValidate onSubmit={onSubmit} className="flex flex-col gap-4">
        <Field label="Name" error={errors.name?.message}>
          {(control) => (
            <Input
              {...control}
              {...form.register("name")}
              type="text"
              autoComplete="off"
            />
          )}
        </Field>
        <Field label="Description" error={errors.description?.message}>
          {(control) => (
            <Textarea
              {...control}
              {...form.register("description")}
              rows={4}
              className="min-h-0 resize-none"
            />
          )}
        </Field>
        <div>
          <FormError message={errors.root?.server?.message} />
          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={!isDirty}
              loading={updateProject.isPending}
            >
              Save changes
            </Button>
          </div>
        </div>
      </form>
    </SettingsSection>
  );
}
