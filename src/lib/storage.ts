import type { Project } from "@/lib/types";

const CHANNEL_NAME = "codesaber:events";

type ProjectEvent = {
  type: "project-updated";
  projectId: string;
  project: Project;
};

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

/** Broadcast live project edits across open editor and preview tabs. */
export function broadcastProjectUpdate(project: Project): void {
  const event: ProjectEvent = {
    type: "project-updated",
    projectId: project.id,
    project,
  };
  getChannel()?.postMessage(event);
}

export function subscribeToProjectUpdates(
  listener: (project: Project) => void,
): () => void {
  const activeChannel = getChannel();
  if (!activeChannel) return () => {};

  const handler = (event: MessageEvent<ProjectEvent>) => {
    if (event.data?.type === "project-updated" && event.data.project) {
      listener(event.data.project);
    }
  };

  activeChannel.addEventListener("message", handler);
  return () => activeChannel.removeEventListener("message", handler);
}
