import { useAppStore } from "@/store/use-app-store";

let saveTimeout: ReturnType<typeof setTimeout> | null = null;
let saveInFlight: Promise<boolean> | null = null;

export async function saveWorkspaceNow(options?: { keepalive?: boolean }): Promise<boolean> {
  if (typeof window === "undefined") return false;

  const { isHydrated, getSnapshot } = useAppStore.getState();
  if (!isHydrated) return false;

  if (saveInFlight) return saveInFlight;

  saveInFlight = (async () => {
    try {
      const res = await fetch("/api/sync", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(getSnapshot()),
        keepalive: options?.keepalive ?? false,
      });
      if (!res.ok) {
        console.error("[sync] Save failed:", res.status, await res.text().catch(() => ""));
        return false;
      }
      return true;
    } catch (error) {
      console.error("[sync] Save error:", error);
      return false;
    } finally {
      saveInFlight = null;
    }
  })();

  return saveInFlight;
}

export function scheduleWorkspaceSave(delayMs = 0) {
  if (typeof window === "undefined") return;

  const { isHydrated } = useAppStore.getState();
  if (!isHydrated) return;

  if (saveTimeout) clearTimeout(saveTimeout);

  if (delayMs <= 0) {
    void saveWorkspaceNow();
    return;
  }

  saveTimeout = setTimeout(() => {
    saveTimeout = null;
    void saveWorkspaceNow();
  }, delayMs);
}

export function flushWorkspaceSave() {
  if (saveTimeout) {
    clearTimeout(saveTimeout);
    saveTimeout = null;
  }
  void saveWorkspaceNow({ keepalive: true });
}
