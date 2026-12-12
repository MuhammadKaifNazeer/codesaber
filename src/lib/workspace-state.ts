export interface StoredWorkspace {
  open: string[];
  active: string | null;
  splitTabId: string | null;
  splitFocused: "main" | "split";
  splitRatio: number;
  live: boolean;
}

const STORAGE_PREFIX = "codesaber:workspace:v1:";

function storageKey(projectId: string): string {
  return `${STORAGE_PREFIX}${projectId}`;
}

export function loadWorkspace(projectId: string): StoredWorkspace | null {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(storageKey(projectId));
    if (!raw) return null;

    const parsed = JSON.parse(raw) as Partial<StoredWorkspace>;
    if (!Array.isArray(parsed.open)) return null;

    const open = parsed.open.filter(
      (id): id is string => typeof id === "string",
    );
    const ratio =
      typeof parsed.splitRatio === "number" && Number.isFinite(parsed.splitRatio)
        ? Math.min(75, Math.max(25, parsed.splitRatio))
        : 50;

    return {
      open,
      active: typeof parsed.active === "string" ? parsed.active : null,
      splitTabId:
        typeof parsed.splitTabId === "string" ? parsed.splitTabId : null,
      splitFocused: parsed.splitFocused === "split" ? "split" : "main",
      splitRatio: ratio,
      live: parsed.live === true,
    };
  } catch {
    return null;
  }
}

export function saveWorkspace(
  projectId: string,
  workspace: StoredWorkspace,
): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(
      storageKey(projectId),
      JSON.stringify(workspace),
    );
  } catch {
    // Persisting the workspace is best-effort.
  }
}
