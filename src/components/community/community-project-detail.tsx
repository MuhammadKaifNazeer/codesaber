"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  ExternalLink,
  FileCode2,
  GitFork,
  Globe2,
  Loader2,
  Lock,
  Pencil,
  Star,
} from "lucide-react";

import { ForkButton } from "@/components/social/fork-button";
import { StarButton, useStarSync } from "@/components/social/star-button";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatRelativeTime } from "@/lib/format";
import {
  LANGUAGE_META,
  type ProjectWithMeta,
} from "@/lib/types";
import { cn } from "@/lib/utils";

interface DetailResponse {
  project: ProjectWithMeta;
  meta: { isOwner: boolean };
}

export function CommunityProjectDetail({ projectId }: { projectId: string }) {
  const [data, setData] = React.useState<DetailResponse | null>(null);
  const [loaded, setLoaded] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;

    fetch(`/api/projects/${projectId}`)
      .then(async (response) => {
        if (!response.ok) return null;
        return (await response.json()) as DetailResponse;
      })
      .then((fetched) => {
        if (cancelled) return;
        setData(fetched);
        setLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setData(null);
        setLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  if (!loaded) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <SiteHeader active="community" />
        <div className="flex flex-1 items-center justify-center">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading project…
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <SiteHeader active="community" />
        <div className="grid flex-1 place-items-center p-6">
          <div className="flex max-w-sm flex-col items-center rounded-2xl border bg-card px-8 py-10 text-center shadow-xl">
            <div className="flex size-11 items-center justify-center rounded-xl border bg-muted text-muted-foreground">
              <Lock className="size-5" />
            </div>
            <h1 className="mt-5 text-xl font-semibold tracking-tight">
              Project unavailable
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              This project is private or no longer exists. Public projects are
              visible to everyone.
            </p>
            <Button asChild className="mt-6">
              <Link href="/community">
                <ArrowLeft />
                Back to community
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const { project, meta } = data;
  const languages = Array.from(
    new Set(project.files.map((file) => file.language)),
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader active="community" />

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-8">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
          <Link href="/community" className="transition-colors hover:text-foreground">
            Community
          </Link>
          <span>/</span>
          {project.owner?.username ? (
            <>
              <Link
                href={`/u/${project.owner.username}`}
                className="transition-colors hover:text-foreground"
              >
                @{project.owner.username}
              </Link>
              <span>/</span>
            </>
          ) : null}
          <span className="truncate text-foreground">{project.name}</span>
        </div>

        <header className="mt-5 flex flex-col gap-5 border-b pb-6 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0">
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <Badge
                variant="outline"
                className={cn(
                  "rounded-full font-mono text-[10px]",
                  project.visibility === "public"
                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                    : "text-muted-foreground",
                )}
              >
                {project.visibility === "public" ? (
                  <Globe2 className="size-2.5" />
                ) : (
                  <Lock className="size-2.5" />
                )}
                {project.visibility === "public" ? "Public project" : "Private project"}
              </Badge>
              {project.publishedSlug ? (
                <Badge
                  variant="outline"
                  className="rounded-full font-mono text-[10px] text-emerald-600 dark:text-emerald-400"
                >
                  Live at /{project.publishedSlug}
                </Badge>
              ) : null}
            </div>

            <h1 className="text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
              {project.name}
            </h1>
            {project.description ? (
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {project.description}
              </p>
            ) : null}

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
              {project.owner?.username ? (
                <Link
                  href={`/u/${project.owner.username}`}
                  className="flex items-center gap-2 transition-colors hover:text-foreground"
                >
                  <OwnerAvatar project={project} />
                  <span className="font-medium text-foreground">
                    {project.owner.name ?? project.owner.username}
                  </span>
                  <span className="font-mono">@{project.owner.username}</span>
                </Link>
              ) : null}
              <span className="flex items-center gap-1.5">
                <CalendarDays className="size-3.5" />
                Updated {formatRelativeTime(project.updatedAt)}
              </span>
              <span className="flex items-center gap-1.5">
                <FileCode2 className="size-3.5" />
                {project.files.length} files
              </span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <StarButton
              projectId={project.id}
              initialStarred={project.starred}
              initialCount={project.starCount}
              showLabel
            />
            <ForkButton projectId={project.id} />
            <Button asChild variant="outline" size="sm">
              <a
                href={`/preview/${project.id}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <ExternalLink />
                Full page
              </a>
            </Button>
            {meta.isOwner ? (
              <Button asChild variant="outline" size="sm">
                <Link href={`/project/${project.id}`}>
                  <Pencil />
                  Edit
                </Link>
              </Button>
            ) : null}
            {project.publishedSlug ? (
              <Button asChild size="sm">
                <a
                  href={`/${project.publishedSlug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <Globe2 />
                  Live site
                </a>
              </Button>
            ) : null}
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.65fr_1fr]">
          <section className="overflow-hidden rounded-xl border bg-card shadow-sm">
            <div className="flex h-9 items-center gap-1.5 border-b bg-chrome px-3">
              <span className="size-2 rounded-full bg-[#ff5f57]/80" />
              <span className="size-2 rounded-full bg-[#febc2e]/80" />
              <span className="size-2 rounded-full bg-[#28c840]/80" />
              <span className="ml-2 flex min-w-0 items-center gap-1.5 truncate font-mono text-[10px] text-muted-foreground">
                <Globe2 className="size-3 shrink-0" />
                {project.publishedSlug
                  ? `/${project.publishedSlug}`
                  : `/community/${project.id}`}
              </span>
            </div>
            <iframe
              src={`/api/projects/${project.id}/preview`}
              title={`${project.name} preview`}
              className="h-[540px] w-full border-0 bg-white"
              sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups allow-downloads allow-pointer-lock"
            />
          </section>

          <aside className="space-y-4">
            <div className="rounded-xl border bg-card p-4">
              <h2 className="text-sm font-semibold tracking-tight">
                About this project
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                {project.description ||
                  "No description yet. Fork it and make it your own."}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2">
                <div className="rounded-lg border bg-background px-3 py-2.5">
                  <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <Star className="size-3 text-amber-500" />
                    Stars
                  </p>
                  <p className="mt-0.5 font-mono text-lg font-semibold">
                    <StarStat
                      projectId={project.id}
                      initialCount={project.starCount}
                    />
                  </p>
                </div>
                <div className="rounded-lg border bg-background px-3 py-2.5">
                  <p className="flex items-center gap-1 text-[11px] text-muted-foreground">
                    <GitFork className="size-3" />
                    Forks
                  </p>
                  <p className="mt-0.5 font-mono text-lg font-semibold">
                    {project.forkCount}
                  </p>
                </div>
              </div>

              <div className="mt-4">
                <p className="text-[11px] font-medium text-muted-foreground">
                  Languages
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {languages.map((language) => (
                    <Badge
                      key={language}
                      variant="secondary"
                      className={cn(
                        "rounded-md px-1.5 py-0 font-mono text-[10px] font-medium",
                        LANGUAGE_META[language].badge,
                      )}
                    >
                      {LANGUAGE_META[language].label}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="rounded-xl border bg-card p-4">
              <h2 className="text-sm font-semibold tracking-tight">Files</h2>
              <ul className="mt-2 space-y-1">
                {project.files.map((file) => (
                  <li
                    key={file.id}
                    className="flex items-center gap-2 rounded-md px-1.5 py-1 text-xs text-muted-foreground"
                  >
                    <FileCode2 className="size-3.5 shrink-0" />
                    <span className="truncate font-mono">{file.name}</span>
                    {file.id === project.entryFileId ? (
                      <Badge
                        variant="outline"
                        className="ml-auto rounded px-1 py-0 font-mono text-[9px]"
                      >
                        entry
                      </Badge>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-xl border border-dashed p-4 text-xs leading-relaxed text-muted-foreground">
              Fork this project to get your own private copy. Your changes never
              touch the original.
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
}

function StarStat({
  projectId,
  initialCount,
}: {
  projectId: string;
  initialCount: number;
}) {
  const count = useStarSync(projectId, initialCount);
  return <>{count}</>;
}

function OwnerAvatar({ project }: { project: ProjectWithMeta }) {
  if (project.owner?.image) {
    return (
      <Image
        src={project.owner.image}
        alt={project.owner.name ?? "Owner avatar"}
        width={24}
        height={24}
        className="size-6 rounded-full object-cover ring-1 ring-border"
      />
    );
  }

  return (
    <span className="flex size-6 items-center justify-center rounded-full bg-primary/15 font-mono text-[9px] font-semibold text-primary">
      {(project.owner?.username ?? project.owner?.name ?? "U")
        .slice(0, 2)
        .toUpperCase()}
    </span>
  );
}
