"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { FileCode2, GitFork, Globe2, Lock } from "lucide-react";

import { StarButton } from "@/components/social/star-button";
import { Badge } from "@/components/ui/badge";
import { formatRelativeTime } from "@/lib/format";
import type { ProjectWithMeta } from "@/lib/types";
import { cn } from "@/lib/utils";

interface CommunityProjectCardProps {
  project: ProjectWithMeta;
  href?: string;
  showVisibility?: boolean;
}

export function CommunityProjectCard({
  project,
  href = `/community/${project.id}`,
  showVisibility = false,
}: CommunityProjectCardProps) {
  const hue = React.useMemo(() => {
    let hash = 0;
    for (let index = 0; index < project.id.length; index += 1) {
      hash = (hash * 31 + project.id.charCodeAt(index)) % 360;
    }
    return hash;
  }, [project.id]);

  const ownerHref = project.owner?.username
    ? `/u/${project.owner.username}`
    : null;

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
      <Link
        href={href}
        className="block outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        aria-label={`View ${project.name}`}
      >
        <div className="relative h-[132px] overflow-hidden border-b bg-[#0a0a0c]">
          <div
            className="absolute -right-10 -top-16 size-48 rounded-full opacity-20 blur-3xl transition-opacity group-hover:opacity-35"
            style={{ background: `hsl(${hue} 85% 60%)` }}
          />
          <div className="flex h-7 items-center gap-1.5 border-b border-white/[0.06] px-3">
            <span className="size-2 rounded-full bg-[#ff5f57]/80" />
            <span className="size-2 rounded-full bg-[#febc2e]/80" />
            <span className="size-2 rounded-full bg-[#28c840]/80" />
            <span className="ml-2 truncate font-mono text-[10px] text-white/40">
              {project.files[0]?.name ?? "untitled"}
            </span>
          </div>

          <div className="space-y-2 px-4 py-3.5 font-mono text-[10px] leading-none">
            <div className="flex items-center gap-2">
              <span className="text-emerald-400/80">&lt;main&gt;</span>
            </div>
            <div className="flex items-center gap-2 pl-3">
              <span className="h-1.5 w-16 rounded-full bg-white/20" />
              <span className="h-1.5 w-8 rounded-full bg-teal-400/50" />
            </div>
            <div className="flex items-center gap-2 pl-3">
              <span className="h-1.5 w-10 rounded-full bg-orange-400/50" />
              <span className="h-1.5 w-20 rounded-full bg-white/10" />
            </div>
            <div className="flex items-center gap-2 pl-3">
              <span className="h-1.5 w-24 rounded-full bg-white/15" />
              <span className="h-1.5 w-6 rounded-full bg-emerald-400/50" />
            </div>
            <div className="flex items-center gap-2">
              <span className="text-emerald-400/80">&lt;/main&gt;</span>
            </div>
          </div>

          <div className="absolute right-2.5 top-9 flex flex-col gap-1.5">
            {showVisibility ? (
              <Badge
                variant="secondary"
                className={cn(
                  "border border-white/10 bg-black/50 font-mono text-[10px] text-white/80 backdrop-blur",
                  project.visibility === "public" &&
                    "text-emerald-300",
                )}
              >
                {project.visibility === "public" ? (
                  <Globe2 className="size-2.5" />
                ) : (
                  <Lock className="size-2.5" />
                )}
                {project.visibility === "public" ? "Public" : "Private"}
              </Badge>
            ) : null}
          </div>
        </div>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="min-w-0">
          <Link
            href={href}
            className="block truncate text-sm font-semibold tracking-tight outline-none hover:text-primary focus-visible:text-primary"
          >
            {project.name}
          </Link>
          {project.description ? (
            <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
              {project.description}
            </p>
          ) : (
            <p className="mt-1 text-xs text-muted-foreground">
              Edited {formatRelativeTime(project.updatedAt)}
            </p>
          )}
        </div>

        <div className="mt-3 flex items-center gap-2">
          {project.owner ? (
            ownerHref ? (
              <Link
                href={ownerHref}
                className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground transition-colors hover:text-foreground"
              >
                <OwnerAvatar owner={project.owner} />
                <span className="truncate font-mono">
                  @{project.owner.username ?? "user"}
                </span>
              </Link>
            ) : (
              <span className="flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
                <OwnerAvatar owner={project.owner} />
                <span className="truncate font-mono">
                  @{project.owner.username ?? "user"}
                </span>
              </span>
            )
          ) : null}
          <span className="ml-auto flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
            <FileCode2 className="size-3" />
            {project.files.length}
          </span>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2 border-t pt-3">
          <StarButton
            projectId={project.id}
            initialStarred={project.starred}
            initialCount={project.starCount}
          />
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <GitFork className="size-3.5" />
            {project.forkCount}
            <span className="hidden sm:inline">
              {project.forkCount === 1 ? "fork" : "forks"}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}

function OwnerAvatar({ owner }: { owner: NonNullable<ProjectWithMeta["owner"]> }) {
  if (owner.image) {
    return (
      <Image
        src={owner.image}
        alt={owner.name ?? "Owner avatar"}
        width={18}
        height={18}
        className="size-[18px] rounded-full object-cover ring-1 ring-border"
      />
    );
  }

  return (
    <span className="flex size-[18px] items-center justify-center rounded-full bg-primary/15 font-mono text-[8px] font-semibold text-primary">
      {(owner.username ?? owner.name ?? "U").slice(0, 2).toUpperCase()}
    </span>
  );
}
