import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";

import { auth } from "@/auth";
import { Workspace } from "@/components/editor/workspace";

export const metadata: Metadata = {
  title: "Editor — CodeSaber",
  description:
    "A VS Code-style editor for HTML, CSS, JavaScript and TypeScript with live preview.",
};

export const instant = false;

export default function ProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex h-screen items-center justify-center bg-background">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading workspace…
          </div>
        </div>
      }
    >
      <ProjectGate params={params} />
    </Suspense>
  );
}

async function ProjectGate({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const callbackUrl = encodeURIComponent(`/project/${id}`);

  if (!session?.user) {
    redirect(`/auth?callbackUrl=${callbackUrl}`);
  }
  if (!session.user.username) {
    redirect(`/onboarding/username?callbackUrl=${callbackUrl}`);
  }

  return <Workspace key={id} projectId={id} />;
}
