"use client";

import * as React from "react";
import { usePathname, useRouter } from "next/navigation";
import { Star } from "lucide-react";
import { useSession } from "next-auth/react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Broadcast so every star display for the same project stays in sync. */
const STAR_EVENT = "codesaber:star-change";

function broadcastStarChange(
  projectId: string,
  starred: boolean,
  starCount: number,
) {
  window.dispatchEvent(
    new CustomEvent(STAR_EVENT, {
      detail: { projectId, starred, starCount },
    }),
  );
}

/**
 * Subscribes to star changes for a project. Used by read-only counters so they
 * mirror the interactive star button without a second fetch.
 */
export function useStarSync(
  projectId: string,
  initialCount: number,
): number {
  const [count, setCount] = React.useState(initialCount);

  React.useEffect(() => {
    function handle(event: Event) {
      const detail = (event as CustomEvent<{
        projectId?: string;
        starCount?: number;
      }>).detail;
      if (detail?.projectId !== projectId) return;
      if (typeof detail.starCount === "number") setCount(detail.starCount);
    }

    window.addEventListener(STAR_EVENT, handle);
    return () => window.removeEventListener(STAR_EVENT, handle);
  }, [projectId]);

  return count;
}

interface StarButtonProps {
  projectId: string;
  initialStarred: boolean;
  initialCount: number;
  className?: string;
  showLabel?: boolean;
}

export function StarButton({
  projectId,
  initialStarred,
  initialCount,
  className,
  showLabel = false,
}: StarButtonProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const pathname = usePathname();
  const [starred, setStarred] = React.useState(initialStarred);
  const [count, setCount] = React.useState(initialCount);
  const [pending, setPending] = React.useState(false);

  async function toggle(event: React.MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();

    if (!session?.user) {
      router.push(`/auth?callbackUrl=${encodeURIComponent(pathname)}`);
      return;
    }

    if (pending) return;
    setPending(true);

    const nextStarred = !starred;
    const previousCount = count;
    const optimisticCount = Math.max(0, previousCount + (nextStarred ? 1 : -1));
    setStarred(nextStarred);
    setCount(optimisticCount);
    broadcastStarChange(projectId, nextStarred, optimisticCount);

    try {
      const response = await fetch(`/api/projects/${projectId}/star`, {
        method: "POST",
      });
      if (!response.ok) throw new Error("Could not update star");
      const data = (await response.json()) as {
        starred?: boolean;
        starCount?: number;
      };
      const resolvedStarred =
        typeof data.starred === "boolean" ? data.starred : nextStarred;
      const resolvedCount =
        typeof data.starCount === "number" ? data.starCount : optimisticCount;
      setStarred(resolvedStarred);
      setCount(resolvedCount);
      broadcastStarChange(projectId, resolvedStarred, resolvedCount);
    } catch {
      setStarred(!nextStarred);
      setCount(previousCount);
      broadcastStarChange(projectId, !nextStarred, previousCount);
    } finally {
      setPending(false);
    }
  }

  return (
    <Button
      type="button"
      variant={starred ? "secondary" : "outline"}
      size="sm"
      className={cn(
        "gap-1.5",
        starred && "text-amber-600 dark:text-amber-400",
        className,
      )}
      onClick={toggle}
      disabled={pending}
      aria-pressed={starred}
      aria-label={starred ? "Remove star" : "Star project"}
    >
      <Star
        className={cn("size-3.5", starred && "fill-current text-amber-500")}
      />
      {count}
      {showLabel ? (
        <span className="hidden sm:inline">{starred ? "Starred" : "Star"}</span>
      ) : null}
    </Button>
  );
}
