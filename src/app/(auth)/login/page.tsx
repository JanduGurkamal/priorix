import { Suspense } from "react";
import { AuthForm } from "@/components/auth/auth-form";
import { LoadingState } from "@/components/shared/loading-state";

export default function LoginPage() {
  return (
    <Suspense fallback={<LoadingState message="Loading..." />}>
      <AuthForm mode="login" />
    </Suspense>
  );
}
