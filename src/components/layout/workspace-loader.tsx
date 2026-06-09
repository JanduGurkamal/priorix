"use client";

import { useSession } from "next-auth/react";
import { useWorkspaceSync } from "@/hooks/use-workspace-sync";
import { LoadingState } from "@/components/shared/loading-state";
import { Button } from "@/components/ui/button";

export function WorkspaceLoader({ children }: { children: React.ReactNode }) {
  const { status } = useSession();
  const { isLoading, isHydrated, syncError } = useWorkspaceSync();

  if (status === "loading" || (status === "authenticated" && (isLoading || !isHydrated))) {
    return <LoadingState message="Loading your workspace from database..." />;
  }

  if (syncError) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="text-destructive">{syncError}</p>
        <Button onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return <>{children}</>;
}
