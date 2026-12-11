"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useResetOnHide } from "@/lib/use-reset-on-hide";
import { applyRegisterError } from "../form-errors";
import { useRegister } from "../mutations";
import {
  registerSchema,
  type RegisterOutput,
  type RegisterValues,
} from "../schemas";
import { AuthCard } from "./auth-card";
import { Field, FormError, PasswordInput } from "./form-parts";

/** Shows the username in lowercase as the user types, keeping the caret. */
function lowercaseInPlace(event: React.ChangeEvent<HTMLInputElement>) {
  const input = event.target;
  const lower = input.value.toLowerCase();
  if (lower === input.value) return;
  const { selectionStart, selectionEnd } = input;
  input.value = lower;
  input.setSelectionRange(selectionStart, selectionEnd);
}

export function RegisterForm() {
  const form = useForm<RegisterValues, unknown, RegisterOutput>({
    resolver: zodResolver(registerSchema),
    mode: "onTouched",
    defaultValues: {
      email: "",
      username: "",
      password: "",
      confirmPassword: "",
    },
  });
  const { errors } = form.formState;
  const registerUser = useRegister();
  const username = form.register("username");

  // Stay busy while the app navigates to the verify email screen.
  const busy = registerUser.isPending || registerUser.isSuccess;

  // Back on this page after a navigation: no submit state, fresh fields.
  const formKey = useResetOnHide(() => {
    registerUser.reset();
    form.reset();
  });

  const onSubmit = form.handleSubmit(({ email, username, password }) => {
    registerUser.mutate(
      { email, username, password },
      { onError: (error) => applyRegisterError(form, error) },
    );
  });

  return (
    <AuthCard
      title="Create your account"
      footerLink={{ href: "/login", label: "Log in" }}
    >
      <form key={formKey} noValidate onSubmit={onSubmit}>
        <div className="flex flex-col gap-4">
          <Field label="Email" error={errors.email?.message}>
            {(control) => (
              <Input
                {...control}
                {...form.register("email")}
                size="lg"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                spellCheck={false}
                autoFocus
              />
            )}
          </Field>
          <Field label="Username" error={errors.username?.message}>
            {(control) => (
              <Input
                {...control}
                {...username}
                onChange={(event) => {
                  lowercaseInPlace(event);
                  return username.onChange(event);
                }}
                size="lg"
                type="text"
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
              />
            )}
          </Field>
          <Field label="Password" error={errors.password?.message}>
            {(control) => (
              <PasswordInput
                {...control}
                {...form.register("password")}
                autoComplete="new-password"
              />
            )}
          </Field>
          <Field
            label="Confirm password"
            error={errors.confirmPassword?.message}
          >
            {(control) => (
              <PasswordInput
                {...control}
                {...form.register("confirmPassword")}
                autoComplete="new-password"
              />
            )}
          </Field>
        </div>
        <div className="mt-6">
          <FormError message={errors.root?.server?.message} />
          <Button type="submit" size="lg" className="w-full" loading={busy}>
            Create account
          </Button>
        </div>
      </form>
    </AuthCard>
  );
}
