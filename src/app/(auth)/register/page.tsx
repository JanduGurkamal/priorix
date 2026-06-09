import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { LoadingState } from "@/components/shared/loading-state";

export default function RegisterPage() {
  return (
    <Suspense fallback={<LoadingState message="Loading..." />}>
      <AuthForm mode="register" />
    </Suspense>
  );
}
