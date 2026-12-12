import type { Metadata } from "next";

import { Workspace } from "@/components/editor/workspace";

export const metadata: Metadata = {
  title: "Editor — CodeSaber",
  description:
    "A VS Code-style editor for HTML, CSS, JavaScript and TypeScript with live preview.",
};

export const instant = false;

export default async function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <Workspace key={id} projectId={id} />;
}
