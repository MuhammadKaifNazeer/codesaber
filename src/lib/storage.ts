import type { Project } from "@/lib/types";

export const PROJECTS_STORAGE_KEY = "codesaber:projects:v1";
const LEGACY_PROJECTS_STORAGE_KEY = "codeforge:projects:v1";
const CHANNEL_NAME = "codesaber:events";

type ProjectEvent = { type: "project-updated"; projectId: string };

let channel: BroadcastChannel | null = null;

function getChannel(): BroadcastChannel | null {
  if (typeof window === "undefined" || !("BroadcastChannel" in window)) {
    return null;
  }
  if (!channel) {
    channel = new BroadcastChannel(CHANNEL_NAME);
  }
  return channel;
}

const EMPTY_PROJECTS: Project[] = [];

/**
 * Reads the current projects payload, migrating the pre-rebrand
 * `codeforge:` key on first load so existing user projects survive.
 */
function readProjectsRaw(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const current = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (current !== null) return current;
    const legacy = window.localStorage.getItem(LEGACY_PROJECTS_STORAGE_KEY);
    if (legacy !== null) {
      window.localStorage.setItem(PROJECTS_STORAGE_KEY, legacy);
      return legacy;
    }
  } catch {
    // Ignore unavailable storage.
  }
  return null;
}

function parseProjects(raw: string | null): Project[] {
  if (!raw) return EMPTY_PROJECTS;

  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return EMPTY_PROJECTS;

    return parsed
      .filter((entry): entry is Project => {
        if (!entry || typeof entry !== "object") return false;
        const project = entry as Project;
        return (
          typeof project.id === "string" &&
          typeof project.name === "string" &&
          Array.isArray(project.files)
        );
      })
      .map((project) => ({
        ...project,
        description: project.description ?? "",
        entryFileId: project.entryFileId ?? null,
        createdAt: project.createdAt ?? Date.now(),
        updatedAt: project.updatedAt ?? Date.now(),
      }));
  } catch {
    return EMPTY_PROJECTS;
  }
}

export function loadProjects(): Project[] {
  return parseProjects(readProjectsRaw());
}

export function persistProjects(projects: Project[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      PROJECTS_STORAGE_KEY,
      JSON.stringify(projects),
    );
  } catch (error) {
    console.error("Unable to save projects to localStorage", error);
  }
}

export function broadcastProjectUpdate(projectId: string): void {
  const events: ProjectEvent = { type: "project-updated", projectId };
  getChannel()?.postMessage(events);
}

export function subscribeToProjectUpdates(
  listener: (projectId: string) => void,
): () => void {
  const activeChannel = getChannel();
  if (!activeChannel) return () => {};

  const handler = (event: MessageEvent<ProjectEvent>) => {
    if (event.data?.type === "project-updated") {
      listener(event.data.projectId);
    }
  };

  activeChannel.addEventListener("message", handler);
  return () => activeChannel.removeEventListener("message", handler);
}

/* -------------------------------------------------------------------------- */
/*  External store adapter (for useSyncExternalStore)                          */
/* -------------------------------------------------------------------------- */

let snapshotRaw: string | null = null;
let snapshotProjects: Project[] = EMPTY_PROJECTS;

/**
 * Returns a cached snapshot so `useSyncExternalStore` can rely on reference
 * equality between reads.
 */
export function getProjectsSnapshot(): Project[] {
  if (typeof window === "undefined") return EMPTY_PROJECTS;

  const raw = readProjectsRaw();

  if (raw === snapshotRaw) return snapshotProjects;

  snapshotRaw = raw;
  snapshotProjects = parseProjects(raw);
  return snapshotProjects;
}

export function getServerProjectsSnapshot(): Project[] {
  return EMPTY_PROJECTS;
}

export function subscribeToProjectStore(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};

  const activeChannel = getChannel();
  const onMessage = () => onChange();
  const onStorage = (event: StorageEvent) => {
    if (
      event.key === PROJECTS_STORAGE_KEY ||
      event.key === LEGACY_PROJECTS_STORAGE_KEY
    ) {
      onChange();
    }
  };

  activeChannel?.addEventListener("message", onMessage);
  window.addEventListener("storage", onStorage);

  return () => {
    activeChannel?.removeEventListener("message", onMessage);
    window.removeEventListener("storage", onStorage);
  };
}
