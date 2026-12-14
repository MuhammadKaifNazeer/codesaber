"use client";

import * as React from "react";
import {
  ChevronDown,
  ChevronsLeft,
  Cloud,
  Copy,
  Download,
  FilePlus2,
  Folder,
  FolderOpen,
  GitBranch,
  Globe2,
  MoreHorizontal,
  Pencil,
  Play,
  Plus,
  Search,
  Settings,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";

import {
  DeleteFileDialog,
  NewFileDialog,
  RenameFileDialog,
} from "@/components/editor/file-dialogs";
import { FileIcon } from "@/components/editor/file-icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useProjects } from "@/hooks/use-projects";
import { downloadFile } from "@/lib/download";
import { type Project, type ProjectFile } from "@/lib/types";
import { cn } from "@/lib/utils";

export type SidebarView = "explorer" | "search" | "source";

const VIEW_META: Record<SidebarView, { title: string; description: string }> = {
  explorer: { title: "Explorer", description: "Project files" },
  search: { title: "Search", description: "Search in files" },
  source: { title: "Source control", description: "Cloud workspace" },
};

interface FileExplorerProps {
  project: Project;
  activeFileId: string | null;
  view: SidebarView;
  onOpenFile: (fileId: string) => void;
  onExportZip: () => void;
  onOpenProjectSettings: () => void;
  onDeploy: () => void;
  onCollapse: () => void;
  className?: string;
}

export function FileExplorer({
  project,
  activeFileId,
  view,
  onOpenFile,
  onExportZip,
  onOpenProjectSettings,
  onDeploy,
  onCollapse,
  className,
}: FileExplorerProps) {
  const {
    addFile,
    renameFile,
    deleteFile,
    duplicateFile,
    setEntryFile,
  } = useProjects();

  const [newFileOpen, setNewFileOpen] = React.useState(false);
  const [renameTarget, setRenameTarget] = React.useState<ProjectFile | null>(
    null,
  );
  const [deleteTarget, setDeleteTarget] = React.useState<ProjectFile | null>(
    null,
  );

  const sortedFiles = React.useMemo(
    () => [...project.files].sort((a, b) => a.name.localeCompare(b.name)),
    [project.files],
  );

  const entryFile = project.files.find(
    (file) => file.id === project.entryFileId,
  );

  function handleCreate(name: string, content: string) {
    const file = addFile(project.id, name, content);
    onOpenFile(file.id);
    toast.success("File created", { description: file.name });
  }

  function handleDelete(fileId: string) {
    const file = project.files.find((entry) => entry.id === fileId);
    deleteFile(project.id, fileId);
    toast.success("File deleted", { description: file?.name });
  }

  return (
    <aside
      className={cn(
        "flex w-[272px] shrink-0 flex-col overflow-hidden rounded-xl border border-editor-border bg-editor shadow-sm dark:shadow-none",
        className,
      )}
    >
      <div className="flex h-11 shrink-0 items-center justify-between pl-4 pr-2">
        <div className="min-w-0">
          <h2 className="truncate text-[13px] font-medium tracking-tight">
            {VIEW_META[view].title}
          </h2>
        </div>
        <div className="flex items-center gap-0.5">
          {view === "explorer" ? (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="size-6 text-muted-foreground"
                  onClick={() => setNewFileOpen(true)}
                  aria-label="New file"
                >
                  <Plus />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">New file</TooltipContent>
            </Tooltip>
          ) : (
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  className="size-6 text-muted-foreground"
                  onClick={onCollapse}
                  aria-label="Collapse sidebar"
                >
                  <ChevronsLeft />
                </Button>
              </TooltipTrigger>
              <TooltipContent side="bottom">Collapse sidebar</TooltipContent>
            </Tooltip>
          )}

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                className="size-6 text-muted-foreground"
                aria-label={`${VIEW_META[view].title} actions`}
              >
                <MoreHorizontal />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52">
              <DropdownMenuItem onSelect={() => setNewFileOpen(true)}>
                <FilePlus2 /> New file
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={onExportZip}>
                <Download /> Export project (.zip)
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={onCollapse}>
                <ChevronsLeft /> Collapse sidebar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {view === "explorer" ? (
        <div
          role="tree"
          aria-label="Project files"
          className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-3"
        >
          <div
            role="treeitem"
            aria-expanded="true"
            aria-selected={false}
            className="mx-2 flex h-8 shrink-0 items-center gap-1.5 rounded-md px-2 text-[13px] font-medium"
          >
            <ChevronDown className="size-3.5 shrink-0 text-muted-foreground" />
            <FolderOpen className="size-4 shrink-0 text-muted-foreground" />
            <span className="truncate" title={project.name}>
              {project.name}
            </span>
            <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground/70">
              {project.files.length}
            </span>
          </div>

          <div className="mt-0.5">
            {sortedFiles.map((file) => {
              const active = file.id === activeFileId;
              const isEntry = project.entryFileId === file.id;

              return (
                <div
                  key={file.id}
                  role="treeitem"
                  aria-selected={active}
                  className={cn(
                    "group relative mx-2 flex h-[30px] items-center rounded-md text-[13px] transition-colors",
                    active
                      ? "bg-active text-foreground"
                      : "text-muted-foreground hover:bg-field hover:text-foreground",
                  )}
                >
                  <button
                    type="button"
                    onClick={() => onOpenFile(file.id)}
                    aria-label={`Open ${file.name}`}
                    aria-current={active ? "true" : undefined}
                    className="flex h-full min-w-0 flex-1 items-center gap-2 rounded-md py-0 pl-6 pr-1 text-left outline-none focus-visible:bg-field"
                  >
                    <FileIcon language={file.language} className="w-[18px]" />
                    <span className="truncate">{file.name}</span>
                    {isEntry ? (
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="ml-auto flex size-4 shrink-0 items-center justify-center">
                            <span className="size-1.5 rounded-full bg-emerald-500" />
                          </span>
                        </TooltipTrigger>
                        <TooltipContent side="right">Entry file</TooltipContent>
                      </Tooltip>
                    ) : null}
                  </button>

                  <div className="flex shrink-0 items-center pr-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 data-[menu-open=true]:opacity-100">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          variant="ghost"
                          size="icon-xs"
                          className="size-5 text-muted-foreground"
                          aria-label={`Actions for ${file.name}`}
                        >
                          <MoreHorizontal />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="start" className="w-48">
                        <DropdownMenuItem onSelect={() => onOpenFile(file.id)}>
                          <FolderOpen /> Open
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => setRenameTarget(file)}
                        >
                          <Pencil /> Rename
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => duplicateFile(project.id, file.id)}
                        >
                          <Copy /> Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={() => {
                            downloadFile(file);
                            toast.success("Download started", {
                              description: file.name,
                            });
                          }}
                        >
                          <Download /> Download file
                        </DropdownMenuItem>
                        {file.language === "html" && !isEntry ? (
                          <>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onSelect={() => {
                                setEntryFile(project.id, file.id);
                                toast.success("Entry file updated", {
                                  description: file.name,
                                });
                              }}
                            >
                              <Play /> Set as entry file
                            </DropdownMenuItem>
                          </>
                        ) : null}
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          variant="destructive"
                          onSelect={() => setDeleteTarget(file)}
                        >
                          <Trash2 /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              );
            })}
          </div>

          {sortedFiles.length === 0 ? (
            <div className="mx-3 mt-2 rounded-lg border border-dashed p-3 text-[12px] text-muted-foreground">
              No files yet.{" "}
              <button
                type="button"
                onClick={() => setNewFileOpen(true)}
                className="font-medium text-foreground underline-offset-2 hover:underline"
              >
                Create one
              </button>
              .
            </div>
          ) : null}
        </div>
      ) : view === "search" ? (
        <SearchView
          project={project}
          activeFileId={activeFileId}
          onOpenFile={onOpenFile}
        />
      ) : (
        <SourceView
          project={project}
          entryFile={entryFile ?? null}
          onExportZip={onExportZip}
          onOpenProjectSettings={onOpenProjectSettings}
          onDeploy={onDeploy}
        />
      )}

      <NewFileDialog
        open={newFileOpen}
        onOpenChange={setNewFileOpen}
        files={project.files}
        onCreate={handleCreate}
      />
      <RenameFileDialog
        file={renameTarget}
        files={project.files}
        onOpenChange={(open) => {
          if (!open) setRenameTarget(null);
        }}
        onRename={(fileId, newName) => {
          renameFile(project.id, fileId, newName);
          toast.success("File renamed", { description: newName });
        }}
      />
      <DeleteFileDialog
        file={deleteTarget}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onDelete={handleDelete}
      />
    </aside>
  );
}

function SearchView({
  project,
  activeFileId,
  onOpenFile,
}: {
  project: Project;
  activeFileId: string | null;
  onOpenFile: (fileId: string) => void;
}) {
  const [query, setQuery] = React.useState("");
  const normalized = query.trim().toLowerCase();

  const results = React.useMemo(() => {
    if (!normalized) return [];
    return project.files
      .map((file) => {
        const lines = file.content.split("\n");
        const matches: Array<{ line: number; text: string; index: number }> = [];
        for (let index = 0; index < lines.length; index += 1) {
          const position = lines[index].toLowerCase().indexOf(normalized);
          if (position === -1) continue;
          matches.push({ line: index + 1, text: lines[index], index: position });
          if (matches.length >= 6) break;
        }
        return { file, matches };
      })
      .filter((entry) => entry.matches.length > 0);
  }, [project.files, normalized]);

  const totalMatches = results.reduce(
    (total, entry) => total + entry.matches.length,
    0,
  );

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="px-3 pb-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search files…"
            aria-label="Search files"
            spellCheck={false}
            className="h-9 w-full rounded-lg border border-editor-border bg-field pr-7 pl-8 text-[12.5px] text-foreground outline-none placeholder:text-muted-foreground/80 focus-visible:border-foreground/25 focus-visible:ring-2 focus-visible:ring-foreground/10"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute top-1/2 right-1.5 flex size-5 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:bg-active hover:text-foreground"
            >
              <X className="size-3" />
            </button>
          ) : null}
        </div>
        {normalized ? (
          <p className="mt-2 px-1 text-[10.5px] text-muted-foreground">
            {totalMatches} {totalMatches === 1 ? "result" : "results"} in{" "}
            {results.length} {results.length === 1 ? "file" : "files"}
          </p>
        ) : null}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-1.5 pb-3">
        {!normalized ? (
          <p className="px-2 py-3 text-[12px] leading-relaxed text-muted-foreground">
            Search across every file in this project. Results open the file at
            its first match.
          </p>
        ) : results.length === 0 ? (
          <p className="px-2 py-3 text-[12px] text-muted-foreground">
            No matches for “{query}”.
          </p>
        ) : (
          results.map(({ file, matches }) => (
            <div key={file.id} className="mb-1">
              <button
                type="button"
                onClick={() => onOpenFile(file.id)}
                className={cn(
                  "flex h-7 w-full items-center gap-2 rounded-md px-2 text-left text-[12px] transition-colors hover:bg-field",
                  activeFileId === file.id
                    ? "text-foreground"
                    : "text-foreground/85",
                )}
              >
                <FileIcon language={file.language} className="w-[18px]" />
                <span className="truncate">{file.name}</span>
                <span className="ml-auto font-mono text-[10px] text-muted-foreground">
                  {matches.length}
                </span>
              </button>
              {matches.map((match) => (
                <button
                  key={`${file.id}-${match.line}`}
                  type="button"
                  onClick={() => onOpenFile(file.id)}
                  className="flex w-full items-start gap-2 rounded-md py-0.5 pr-2 pl-7 text-left text-[11.5px] text-muted-foreground transition-colors hover:bg-field hover:text-foreground"
                >
                  <span className="w-5 shrink-0 text-right font-mono text-[10px] text-muted-foreground/60">
                    {match.line}
                  </span>
                  <Snippet text={match.text} index={match.index} length={normalized.length} />
                </button>
              ))}
            </div>
          ))
        )}
      </div>
    </div>
  );
}

function Snippet({
  text,
  index,
  length,
}: {
  text: string;
  index: number;
  length: number;
}) {
  const start = Math.max(0, index - 14);
  const end = Math.min(text.length, index + length + 26);
  const before = `${start > 0 ? "…" : ""}${text.slice(start, index)}`;
  const match = text.slice(index, index + length);
  const after = `${text.slice(index + length, end)}${end < text.length ? "…" : ""}`;

  return (
    <span className="min-w-0 truncate font-mono text-[10.5px] leading-4">
      {before}
      <span className="rounded-sm bg-active px-0.5 text-foreground">
        {match}
      </span>
      {after}
    </span>
  );
}

function SourceView({
  project,
  entryFile,
  onExportZip,
  onOpenProjectSettings,
  onDeploy,
}: {
  project: Project;
  entryFile: ProjectFile | null;
  onExportZip: () => void;
  onOpenProjectSettings: () => void;
  onDeploy: () => void;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-3 pb-4">
      <div className="rounded-lg border border-editor-border bg-field/50 p-3">
        <div className="flex items-center gap-2 text-[12px] font-medium">
          <span className="flex size-6 items-center justify-center rounded-md border border-editor-border bg-editor">
            <Cloud className="size-3.5 text-emerald-500" />
          </span>
          Cloud workspace
          <span className="ml-auto size-1.5 rounded-full bg-emerald-500" />
        </div>
        <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
          Autosave keeps every change in your CodeSaber account. No local
          repository is needed in the browser.
        </p>
      </div>

      <section>
        <h3 className="px-1 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Workspace
        </h3>
        <div className="mt-1.5 space-y-px text-[12px]">
          <div className="flex items-center gap-2 rounded-md px-2 py-1.5 text-muted-foreground">
            <GitBranch className="size-3.5" />
            <span className="text-foreground">main</span>
            <span className="ml-auto font-mono text-[10px]">cloud</span>
          </div>
          <div className="flex items-center gap-2 rounded-md px-2 py-1.5 text-muted-foreground">
            <Folder className="size-3.5" />
            {project.files.length} files
            <span className="ml-auto font-mono text-[10px]">
              {project.visibility === "public" ? "public" : "private"}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-md px-2 py-1.5 text-muted-foreground">
            <Play className="size-3.5" />
            <span className="truncate">
              {entryFile ? entryFile.name : "No entry file"}
            </span>
            <span className="ml-auto font-mono text-[10px]">entry</span>
          </div>
        </div>
      </section>

      <section>
        <h3 className="px-1 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">
          Publish
        </h3>
        <div className="mt-1.5 rounded-lg border border-editor-border p-2.5">
          {project.publishedSlug ? (
            <>
              <div className="flex items-center gap-1.5 text-[12px] font-medium">
                <Globe2 className="size-3.5 text-emerald-500" />
                Published
              </div>
              <p className="mt-1 truncate font-mono text-[10.5px] text-muted-foreground">
                /{project.publishedSlug}
              </p>
            </>
          ) : (
            <>
              <div className="flex items-center gap-1.5 text-[12px] font-medium">
                <Globe2 className="size-3.5 text-muted-foreground" />
                Not published yet
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-muted-foreground">
                Deploy to get a clean, shareable URL for this project.
              </p>
            </>
          )}

          <div className="mt-2.5 flex flex-col gap-1.5">
            <button
              type="button"
              onClick={onDeploy}
              className="flex h-8 items-center justify-center gap-1.5 rounded-lg bg-foreground text-[12px] font-medium text-background transition-opacity hover:opacity-90"
            >
              <Upload className="size-3.5" />
              {project.publishedSlug ? "Update live site" : "Deploy project"}
            </button>
            <button
              type="button"
              onClick={onOpenProjectSettings}
              className="flex h-8 items-center justify-center gap-1.5 rounded-lg border border-editor-border bg-editor text-[12px] font-medium text-muted-foreground transition-colors hover:bg-field hover:text-foreground"
            >
              <Settings className="size-3.5" />
              Project settings
            </button>
          </div>
        </div>
      </section>

      <button
        type="button"
        onClick={onExportZip}
        className="mt-auto flex h-8 items-center gap-2 rounded-lg border border-editor-border px-2.5 text-[12px] text-muted-foreground transition-colors hover:bg-field hover:text-foreground"
      >
        <Download className="size-3.5" />
        Export project as ZIP
        <span className="ml-auto font-mono text-[10px]">.zip</span>
      </button>
    </div>
  );
}
