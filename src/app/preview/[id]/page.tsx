import type { Metadata } from "next";

import { FullPreview } from "@/components/preview/full-preview";

export const metadata: Metadata = {
  title: "Preview — CodeSaber",
  description: "A full-page live preview of a CodeSaber project.",
};

export const instant = false;

export default async function PreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <FullPreview projectId={id} />;
}
