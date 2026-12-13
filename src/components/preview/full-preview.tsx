"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowLeft, Loader2, Pencil, Radio, RotateCw } from "lucide-react";

import { LogoMark } from "@/components/logo";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { buildPreviewHtml } from "@/lib/preview";
import { subscribeToProjectUpdates } from "@/lib/storage";
import type { Project } from "@/lib/types";

export function FullPreview({ projectId }: { projectId: string }) {
  const [project, setProject] = React.useState<Project | null>(null);
  const [loaded, setLoaded] = React.useState(false);
  const [nonce, setNonce] = React.useState(0);

  React.useEffect(() => {
    let cancelled = false;
    fetch(`/api/projects/${projectId}`)
      .then(async (response) => {
        if (!response.ok) return null;
        const data = (await response.json()) as { project?: Project };
        return data.project ?? null;
      })
      .then((fetched) => {
        if (cancelled) return;
        setProject(fetched);
        setLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setProject(null);
        setLoaded(true);
      });

    const unsubscribe = subscribeToProjectUpdates((updated) => {
      if (updated.id === projectId) {
        setProject(updated);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [projectId]);

  const html = React.useMemo(
    () => (project ? buildPreviewHtml(project) : ""),
    [project],
  );

  React.useEffect(() => {
    if (project) document.title = `${project.name} — Live preview`;
  }, [project]);

  if (!loaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <Loader2 className="size-4 animate-spin" />
          Loading preview…
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="grid min-h-screen place-items-center bg-grid p-6">
        <div className="flex max-w-sm flex-col items-center rounded-2xl border bg-card px-8 py-10 text-center shadow-xl">
          <LogoMark className="size-11 rounded-xl" />
          <h1 className="mt-5 text-xl font-semibold tracking-tight">
            Preview unavailable
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            This project could not be found or you do not have access to it.
          </p>
          <Button asChild className="mt-6">
            <Link href="/dashboard">Back to your profile</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-white">
      <iframe
        key={nonce}
        srcDoc={html}
        title={`${project.name} preview`}
        className="h-full w-full border-0 bg-white"
        sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups allow-downloads allow-pointer-lock"
      />

      <div className="fixed bottom-4 left-1/2 flex -translate-x-1/2 items-center gap-1 rounded-full border bg-background/85 px-1.5 py-1 shadow-xl backdrop-blur-md">
        <span className="flex items-center gap-1.5 pl-2.5 pr-1.5 text-[11px] font-medium text-muted-foreground">
          <Radio className="size-3 text-emerald-500" />
          Live
          <span
            className="size-1.5 animate-pulse rounded-full bg-emerald-500"
            aria-hidden="true"
          />
        </span>
        <span className="h-4 w-px bg-border" />
        <Tooltip>
          <TooltipTrigger asChild>
            <Button asChild variant="ghost" size="sm" className="gap-1.5">
              <Link href={`/project/${project.id}`}>
                <Pencil className="size-3" />
                Edit
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">Open in the editor</TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => {
                setNonce((value) => value + 1);
              }}
              aria-label="Refresh preview"
            >
              <RotateCw className="size-3.5" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top">Refresh</TooltipContent>
        </Tooltip>
        <Button asChild variant="ghost" size="icon-sm" aria-label="Your profile">
          <Link href="/dashboard">
            <ArrowLeft className="size-3.5" />
          </Link>
        </Button>
      </div>
    </div>
  );
}
