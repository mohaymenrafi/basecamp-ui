"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useResetOnHide } from "@/lib/use-reset-on-hide";
import { applyLoginError } from "../form-errors";
import { isEmailNotVerified, useLogin } from "../mutations";
import { loginSchema, type LoginOutput, type LoginValues } from "../schemas";
import { AuthCard } from "./auth-card";
import { DemoCredentialsHint, DemoLoginButton } from "./demo-login-button";
import { Field, FormError, PasswordInput } from "./form-parts";

export function LoginForm() {
  const form = useForm<LoginValues, unknown, LoginOutput>({
    resolver: zodResolver(loginSchema),
    mode: "onTouched",
    defaultValues: { identifier: "", password: "" },
  });
  const { errors } = form.formState;
  const login = useLogin();
  // Which button started the running login, so only that one shows a spinner.
  const [source, setSource] = useState<"form" | "demo">("form");

  // Stay busy while the app navigates away after success or an unverified email.
  const busy =
    login.isPending || login.isSuccess || isEmailNotVerified(login.error);

  function startLogin(
    values: { identifier: string; password: string },
    from: "form" | "demo",
  ) {
    setSource(from);
    form.clearErrors("root");
    // Read at submit time, not with `useSearchParams`: the page stays static
    // and the form is in the prerendered HTML (design decision 1).
    const redirect = new URLSearchParams(window.location.search).get(
      "redirect",
    );
    login.mutate(
      { ...values, redirect },
      { onError: (error) => applyLoginError(form, error) },
    );
  }

  const onSubmit = form.handleSubmit((values) => startLogin(values, "form"));

  // Back on this page after a navigation: no login state, fresh fields.
  const formKey = useResetOnHide(() => {
    login.reset();
    form.reset();
    setSource("form");
  });

  function fillDemo(values: { identifier: string; password: string }) {
    form.clearErrors();
    form.setValue("identifier", values.identifier, { shouldDirty: true });
    form.setValue("password", values.password, { shouldDirty: true });
  }

  return (
    <AuthCard
      title="Log in"
      footerLink={{ href: "/register", label: "Create an account" }}
    >
      <form key={formKey} noValidate onSubmit={onSubmit}>
        <DemoCredentialsHint onFill={fillDemo} disabled={busy} />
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
          <Field
            label="Password"
            error={errors.password?.message}
            labelAside={
              <Link
                href="/forgot-password"
                // Keep focus in the field: a blur would show its error and
                // shift the layout under the pointer before the click lands.
                onPointerDown={(event) => event.preventDefault()}
                className="rounded-sm text-small text-primary underline-offset-4 hover:underline"
              >
                Forgot password?
              </Link>
            }
          >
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
          <Button
            type="submit"
            size="lg"
            className="w-full"
            loading={busy && source === "form"}
            disabled={busy}
          >
            Log in
          </Button>
          <DemoLoginButton
            onLogin={(credentials) => startLogin(credentials, "demo")}
            loading={busy && source === "demo"}
            disabled={busy}
          />
        </div>
      </form>
    </AuthCard>
  );
}
