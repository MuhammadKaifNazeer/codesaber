"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { GitFork, Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { useProjects } from "@/hooks/use-projects";
import { cn } from "@/lib/utils";

interface ForkButtonProps {
  projectId: string;
  className?: string;
  size?: React.ComponentProps<typeof Button>["size"];
}

export function ForkButton({
  projectId,
  className,
  size = "sm",
}: ForkButtonProps) {
  const { data: session, status } = useSession();
  const { forkProject } = useProjects();
  const router = useRouter();
  const pathname = usePathname();
  const [forking, setForking] = React.useState(false);

  async function handleFork() {
    if (forking) return;

    if (!session?.user) {
      router.push(`/auth?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }

    setForking(true);
    const fork = await forkProject(projectId);
    setForking(false);
    if (fork) router.push(`/project/${fork.id}`);
  }

  return (
    <Button
      type="button"
      size={size}
      className={cn("gap-1.5", className)}
      onClick={handleFork}
      disabled={status === "loading" || forking}
    >
      {forking ? <Loader2 className="animate-spin" /> : <GitFork />}
      {forking ? "Forking…" : "Fork"}
    </Button>
  );
}
