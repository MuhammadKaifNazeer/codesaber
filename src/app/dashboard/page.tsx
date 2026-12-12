import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Loader2 } from "lucide-react";

import { auth } from "@/auth";
import { Dashboard } from "@/components/dashboard/dashboard";

export const metadata: Metadata = {
  title: "Dashboard — CodeSaber",
  description: "Create and manage your browser-based coding projects.",
};

export default function DashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-background">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading dashboard…
          </div>
        </div>
      }
    >
      <DashboardGate />
    </Suspense>
  );
}

async function DashboardGate() {
  const session = await auth();
  if (!session?.user) {
    redirect("/auth?callbackUrl=%2Fdashboard");
  }
  if (!session.user.username) {
    redirect("/onboarding/username?callbackUrl=%2Fdashboard");
  }
  return <Dashboard />;
}
