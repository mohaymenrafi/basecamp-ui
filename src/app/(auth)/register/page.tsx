import type { Metadata } from "next";
import { PublicOnly } from "@/features/auth/components/public-only";
import { RegisterForm } from "@/features/auth/components/register-form";

export const metadata: Metadata = {
  title: "Create account · Project Camp",
};

export default function RegisterPage() {
  return (
    <PublicOnly>
      <RegisterForm />
    </PublicOnly>
  );
}
