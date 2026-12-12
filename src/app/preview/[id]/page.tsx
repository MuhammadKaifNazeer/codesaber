import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";

import { auth } from "@/auth";
import { FullPreview } from "@/components/preview/full-preview";

export const metadata: Metadata = {
  title: "Preview — CodeSaber",
  description: "A full-page live preview of a CodeSaber project.",
};

export const instant = false;

export default function PreviewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading preview…
          </div>
        </div>
      }
    >
      <PreviewGate params={params} />
    </Suspense>
  );
}

async function PreviewGate({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await auth();
  const callbackUrl = encodeURIComponent(`/preview/${id}`);

  if (!session?.user) {
    redirect(`/auth?callbackUrl=${callbackUrl}`);
  }
  if (!session.user.username) {
    redirect(`/onboarding/username?callbackUrl=${callbackUrl}`);
  }

  return <FullPreview projectId={id} />;
}
