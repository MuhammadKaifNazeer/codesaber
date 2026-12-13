"use client";

import * as React from "react";
import Link from "next/link";
import {
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FolderOpen,
  Globe2,
  Lock,
  MoreHorizontal,
  Pencil,
  Play,
  Settings,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ProjectSettingsDialog } from "@/components/dashboard/project-settings-dialog";
import { useProjects } from "@/hooks/use-projects";
import { downloadProjectZip } from "@/lib/download";
import { formatFullDate, formatRelativeTime } from "@/lib/format";
import { LANGUAGE_META, type Project } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProjectCard({ project }: { project: Project }) {
  const { updateProject, deleteProject, duplicateProject } = useProjects();
  const [renameOpen, setRenameOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [name, setName] = React.useState(project.name);

  const languages = React.useMemo(() => {
    const seen = new Set(project.files.map((file) => file.language));
    return Array.from(seen).slice(0, 3);
  }, [project.files]);

  async function handleDownload() {
    const promise = downloadProjectZip(project);
    toast.promise(promise, {
      loading: "Packaging project…",
      success: "ZIP download started",
      error: "Could not export this project",
    });
  }

  function handleRename(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const nextName = name.trim();
    if (!nextName) return;
    updateProject(project.id, { name: nextName });
    setRenameOpen(false);
    toast.success("Project renamed");
  }

  async function handleDuplicate() {
    const copy = await duplicateProject(project.id);
    if (copy) {
      toast.success("Project duplicated", { description: copy.name });
    }
  }

  const hue = React.useMemo(() => {
    let hash = 0;
    for (let index = 0; index < project.id.length; index += 1) {
      hash = (hash * 31 + project.id.charCodeAt(index)) % 360;
    }
    return hash;
  }, [project.id]);

  return (
    <div className="group relative overflow-hidden rounded-xl border bg-card transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5">
      <Link
        href={`/project/${project.id}`}
        className="block outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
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
        </div>
      </Link>

      <div className="absolute right-2.5 top-9">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="secondary"
              size="icon-sm"
              className="border border-white/10 bg-black/40 text-white/80 opacity-0 backdrop-blur transition-opacity group-hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
              aria-label={`Actions for ${project.name}`}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem asChild>
              <Link href={`/project/${project.id}`}>
                <FolderOpen /> Open project
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link href={`/preview/${project.id}`} target="_blank">
                <Play /> Open preview
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={() => setSettingsOpen(true)}>
              <Settings /> Project settings
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={() => {
                setName(project.name);
                setRenameOpen(true);
              }}
            >
              <Pencil /> Rename
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleDuplicate}>
              <Copy /> Duplicate
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={handleDownload}>
              <Download /> Export ZIP
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              variant="destructive"
              onSelect={() => setDeleteOpen(true)}
            >
              <Trash2 /> Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="p-4">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <Link
              href={`/project/${project.id}`}
              className="block truncate text-sm font-semibold tracking-tight outline-none hover:text-primary focus-visible:text-primary"
            >
              {project.name}
            </Link>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Edited {formatRelativeTime(project.updatedAt)}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-1.5">
            <Badge
              variant="outline"
              className={cn(
                "rounded-md px-1.5 py-0 font-mono text-[10px] font-medium",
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
              {project.visibility === "public" ? "Public" : "Private"}
            </Badge>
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
          <span className="flex shrink-0 items-center gap-1 text-[11px] text-muted-foreground">
            <FileCode2 className="size-3" />
            {project.files.length} files
          </span>
        </div>

        {project.publishedSlug ? (
          <a
            href={`/${project.publishedSlug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 flex items-center gap-1.5 truncate font-mono text-[11px] text-emerald-600 transition-colors hover:text-emerald-500 dark:text-emerald-400"
          >
            <ExternalLink className="size-3 shrink-0" />
            <span className="truncate">/{project.publishedSlug}</span>
          </a>
        ) : null}
      </div>

      <ProjectSettingsDialog
        project={project}
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
      />

      <Dialog open={renameOpen} onOpenChange={setRenameOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Rename project</DialogTitle>
            <DialogDescription>
              Created {formatFullDate(project.createdAt)}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleRename} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor={`rename-${project.id}`}>Project name</Label>
              <Input
                id={`rename-${project.id}`}
                value={name}
                autoFocus
                maxLength={80}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenameOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={!name.trim()}>
                Save changes
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{project.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This permanently removes the project and its {project.files.length}{" "}
              files from your CodeSaber account. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => {
                deleteProject(project.id);
                toast.success("Project deleted");
              }}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              Delete project
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
