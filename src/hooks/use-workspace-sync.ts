"use client";

import { useEffect } from "react";
import { useSession } from "next-auth/react";
import { flushWorkspaceSave } from "@/lib/client/persist-workspace";
import { useAppStore } from "@/store/use-app-store";

export function useWorkspaceSync() {
  const { status } = useSession();
  const loadFromServer = useAppStore((s) => s.loadFromServer);
  const setLoading = useAppStore((s) => s.setLoading);
  const isHydrated = useAppStore((s) => s.isHydrated);
  const syncError = useAppStore((s) => s.syncError);
  const setSyncError = useAppStore((s) => s.setSyncError);

  useEffect(() => {
    if (status !== "authenticated") return;

    let cancelled = false;
    setLoading(true);
    setSyncError(null);
    useAppStore.setState({ isHydrated: false });

    const load = () =>
      fetch("/api/sync", { cache: "no-store" })
        .then((res) => {
          if (!res.ok) throw new Error(`Failed to load (${res.status})`);
          return res.json();
        })
        .then((data) => {
          if (cancelled) return;
          loadFromServer(data);
        })
        .catch((err) => {
          if (cancelled) return;
          console.error("Workspace sync failed:", err);
          setSyncError("Could not load your data from the database. Please refresh.");
          setLoading(false);
        });

    load();
    return () => {
      cancelled = true;
    };
  }, [status, loadFromServer, setLoading, setSyncError]);

  useEffect(() => {
    const onLeave = () => flushWorkspaceSave();
    window.addEventListener("pagehide", onLeave);
    window.addEventListener("beforeunload", onLeave);
    return () => {
      window.removeEventListener("pagehide", onLeave);
      window.removeEventListener("beforeunload", onLeave);
    };
  }, []);

  return { isLoading: useAppStore((s) => s.isLoading), isHydrated, syncError };
}
