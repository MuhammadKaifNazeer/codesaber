import type { Project } from "@/lib/types";

export const PROJECTS_STORAGE_KEY = "codeforge:projects:v1";
const CHANNEL_NAME = "codeforge:events";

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

export function loadProjects(): Project[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = window.localStorage.getItem(PROJECTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];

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
    return [];
  }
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
