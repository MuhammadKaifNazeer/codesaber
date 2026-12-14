"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Box,
  Check,
  ChevronDown,
  Copy,
  Download,
  ExternalLink,
  FileDown,
  Globe2,
  Plus,
  Search,
  Settings,
  Share2,
  Upload,
} from "lucide-react";

import { LogoMark } from "@/components/logo";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";

interface EditorTopBarProps {
  project: Project;
  projects: Project[];
  live: boolean;
  onToggleLive: () => void;
  onOpenSearch: () => void;
  onNewProject: () => void;
  onOpenProjectSettings: () => void;
  onExportZip: () => void;
  onExportActive: () => void;
  canExportActive: boolean;
  onDeploy: () => void;
  onCopyLiveUrl: () => void;
  onShare: () => void;
}

export function EditorTopBar({
  project,
  projects,
  live,
  onToggleLive,
  onOpenSearch,
  onNewProject,
  onOpenProjectSettings,
  onExportZip,
  onExportActive,
  canExportActive,
  onDeploy,
  onCopyLiveUrl,
  onShare,
}: EditorTopBarProps) {
  const { data: session } = useSession();
  const user = session?.user;
  const profileHref = user?.username ? `/u/${user.username}` : "/dashboard";
  const initials = (user?.username ?? user?.name ?? "U")
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 px-4">
      <div className="flex min-w-0 flex-1 basis-0 items-center gap-2.5">
        <Link
          href="/"
          aria-label="CodeSaber home"
          className="flex shrink-0 items-center gap-2.5"
        >
          <LogoMark className="size-7 rounded-lg" />
          <span className="hidden text-base font-semibold tracking-tight sm:inline">
            CodeSaber
          </span>
        </Link>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              aria-label={`Project: ${project.name}`}
              className="flex h-9 min-w-0 max-w-[200px] items-center gap-2 rounded-full border border-editor-border bg-field px-3 text-[12.5px] font-medium outline-none transition-colors hover:bg-active focus-visible:ring-2 focus-visible:ring-foreground/10"
            >
              <Box className="size-3.5 shrink-0 text-muted-foreground" />
              <span className="truncate">{project.name}</span>
              <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-64">
            <DropdownMenuLabel className="text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
              Projects
            </DropdownMenuLabel>
            {projects.map((entry) => (
              <DropdownMenuItem key={entry.id} asChild>
                <Link href={`/project/${entry.id}`} className="gap-2">
                  <span className="flex size-4 shrink-0 items-center justify-center">
                    {entry.id === project.id ? (
                      <Check className="size-3.5" />
                    ) : null}
                  </span>
                  <span className="truncate">{entry.name}</span>
                  {entry.visibility === "public" ? (
                    <Globe2 className="ml-auto size-3 text-muted-foreground" />
                  ) : null}
                </Link>
              </DropdownMenuItem>
            ))}
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={onNewProject}>
              <Plus /> New project
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={onOpenProjectSettings}>
              <Settings /> Project settings
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href="/dashboard">
                <ExternalLink /> Back to profile
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <button
          type="button"
          onClick={onToggleLive}
          aria-pressed={live}
          aria-label={live ? "Stop live preview" : "Start live preview"}
          className="hidden h-9 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[12px] outline-none transition-colors hover:bg-field focus-visible:bg-field lg:flex"
        >
          <span
            className={cn(
              "size-2 rounded-full",
              live
                ? "bg-emerald-500 shadow-[0_0_6px] shadow-emerald-500/60"
                : "bg-muted-foreground/40",
            )}
          />
          <span className="font-medium text-foreground/85">Cloud</span>
          <span className="text-muted-foreground/60">·</span>
          <span
            className={cn(
              "font-medium",
              live ? "text-emerald-500" : "text-muted-foreground",
            )}
          >
            {live ? "Running" : "Stopped"}
          </span>
        </button>
      </div>

      <div className="hidden w-[min(32vw,400px)] shrink-0 justify-center md:flex">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex h-9 w-full items-center gap-2.5 rounded-xl border border-editor-border bg-field px-3 text-[12.5px] text-muted-foreground outline-none transition-colors hover:border-foreground/15 hover:text-foreground focus-visible:border-foreground/20 focus-visible:ring-2 focus-visible:ring-foreground/10"
        >
          <Search className="size-4 shrink-0" />
          <span className="truncate">Search anything…</span>
          <kbd className="ml-auto shrink-0 rounded-md border border-editor-border bg-editor px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground">
            ⌘ K
          </kbd>
        </button>
      </div>

      <div className="flex flex-1 basis-0 items-center justify-end gap-2">
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={onShare}
              aria-label="Share project"
              className="hidden size-8 items-center justify-center rounded-full border border-editor-border bg-field text-muted-foreground outline-none transition-colors hover:bg-active hover:text-foreground focus-visible:ring-2 focus-visible:ring-foreground/10 sm:flex"
            >
              <Share2 className="size-3.5" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Share project</TooltipContent>
        </Tooltip>

        <span className="mx-0.5 hidden h-5 w-px bg-editor-border sm:block" />

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              type="button"
              className="flex h-9 items-center gap-1.5 rounded-xl border border-editor-border bg-editor px-3 text-[12.5px] font-medium text-foreground outline-none transition-colors hover:bg-field focus-visible:ring-2 focus-visible:ring-foreground/10"
            >
              <Download className="size-3.5" />
              <span className="hidden lg:inline">Export</span>
              <ChevronDown className="size-3 opacity-60" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-60">
            <DropdownMenuItem onSelect={onExportZip}>
              <Download /> Download project (.zip)
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={onExportActive}
              disabled={!canExportActive}
            >
              <FileDown />
              Download active file
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>

        <div className="flex h-9 items-stretch">
          <button
            type="button"
            onClick={onDeploy}
            className="flex items-center gap-1.5 rounded-l-xl bg-zinc-900 px-3 text-[12.5px] font-medium text-white outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-foreground/20 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
          >
            <Upload className="size-3.5" />
            <span className="hidden sm:inline">
              {project.publishedSlug ? "Update" : "Deploy"}
            </span>
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label="Deploy options"
                className="flex w-7 items-center justify-center rounded-r-xl bg-zinc-900 text-white outline-none transition-colors hover:bg-zinc-800 focus-visible:ring-2 focus-visible:ring-foreground/20 dark:bg-white dark:text-zinc-900 dark:hover:bg-zinc-200"
              >
                <ChevronDown className="size-3.5" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-56">
              <DropdownMenuItem onSelect={onDeploy}>
                <Upload />
                {project.publishedSlug
                  ? "Update live site…"
                  : "Publish project…"}
              </DropdownMenuItem>
              {project.publishedSlug ? (
                <>
                  <DropdownMenuItem asChild>
                    <a
                      href={`/${project.publishedSlug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink /> View live site
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={onCopyLiveUrl}>
                    <Copy /> Copy live link
                  </DropdownMenuItem>
                </>
              ) : null}
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={onOpenProjectSettings}>
                <Settings /> Project settings
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <Link
              href={user ? profileHref : "/auth"}
              aria-label={user ? "Your profile" : "Sign in"}
              className="ml-0.5 flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full border border-editor-border bg-field outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-foreground/10"
            >
              {user?.image ? (
                <Image
                  src={user.image}
                  alt={user.name ?? "Profile"}
                  width={32}
                  height={32}
                  className="size-8 object-cover"
                />
              ) : (
                <span className="font-mono text-[10px] font-semibold text-muted-foreground">
                  {user ? initials : "?"}
                </span>
              )}
            </Link>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            {user?.username ? `@${user.username}` : "Your profile"}
          </TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
