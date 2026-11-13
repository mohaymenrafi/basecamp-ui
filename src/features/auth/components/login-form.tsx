"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { applyLoginError } from "../form-errors";
import { isEmailNotVerified, useLogin } from "../mutations";
import { loginSchema, type LoginOutput, type LoginValues } from "../schemas";
import { AuthCard } from "./auth-card";
import { Field, FormError, PasswordInput } from "./form-parts";

export function LoginForm() {
  const form = useForm<LoginValues, unknown, LoginOutput>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { identifier: "", password: "" },
  });
  const { errors } = form.formState;
  const login = useLogin();

  // Stay busy while the app navigates away after success or an unverified email.
  const busy =
    login.isPending || login.isSuccess || isEmailNotVerified(login.error);

  const onSubmit = form.handleSubmit((values) => {
    // Read at submit time, not with `useSearchParams`: the page stays static
    // and the form is in the prerendered HTML (design decision 1).
    const redirect = new URLSearchParams(window.location.search).get(
      "redirect",
    );
    login.mutate(
      { ...values, redirect },
      { onError: (error) => applyLoginError(form, error) },
    );
  });

  return (
    <AuthCard
      title="Log in"
      footerLink={{ href: "/register", label: "Create an account" }}
    >
      <form noValidate onSubmit={onSubmit}>
        <div className="flex flex-col gap-4">
          <Field label="Email or username" error={errors.identifier?.message}>
            {(control) => (
              <Input
                {...control}
                {...form.register("identifier")}
                size="lg"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                autoFocus
              />
            )}
          </Field>
          <Field label="Password" error={errors.password?.message}>
            {(control) => (
              <PasswordInput
                {...control}
                {...form.register("password")}
                autoComplete="current-password"
              />
            )}
          </Field>
        </div>
        <div className="mt-6">
          <FormError message={errors.root?.server?.message} />
          <Button type="submit" size="lg" className="w-full" loading={busy}>
            Log in
          </Button>
        </div>
      </form>
    </AuthCard>
  );
}
