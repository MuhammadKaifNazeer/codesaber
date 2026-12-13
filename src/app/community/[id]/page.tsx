import type { Metadata } from "next";

import { CommunityProjectDetail } from "@/components/community/community-project-detail";

export const instant = false;

export const metadata: Metadata = {
  title: "Project — CodeSaber Community",
  description: "Preview, star and fork a public CodeSaber project.",
};

export default async function CommunityProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <CommunityProjectDetail projectId={id} />;
}
