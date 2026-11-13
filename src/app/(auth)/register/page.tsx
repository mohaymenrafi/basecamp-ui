import type { Metadata } from "next";
import { PublicOnlyRedirect } from "@/features/auth/components/public-only-redirect";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata: Metadata = {
  title: "Create account · Project Camp",
};

export default function RegisterPage() {
  return (
    <>
      <PublicOnlyRedirect />
      <RegisterForm />
    </>
  );
}
