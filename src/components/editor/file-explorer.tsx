"use client";

import * as React from "react";
import {
  ChevronsLeft,
  Copy,
  Download,
  FilePlus2,
  FolderOpen,
  MoreHorizontal,
  Pencil,
  Play,
  Plus,
  Trash2,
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
import type { Project, ProjectFile } from "@/lib/types";
import { cn } from "@/lib/utils";

interface FileExplorerProps {
  project: Project;
  activeFileId: string | null;
  onOpenFile: (fileId: string) => void;
  onExportZip: () => void;
  onCollapse: () => void;
  className?: string;
}

export function FileExplorer({
  project,
  activeFileId,
  onOpenFile,
  onExportZip,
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
        "flex w-56 shrink-0 flex-col border-r border-editor-border bg-chrome",
        className,
      )}
    >
      <div className="flex h-9 shrink-0 items-center justify-between pl-3 pr-1.5">
        <span className="text-[10.5px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          Explorer
        </span>
        <div className="flex items-center">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground"
                onClick={() => setNewFileOpen(true)}
                aria-label="New file"
              >
                <FilePlus2 />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">New file</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground"
                onClick={onExportZip}
                aria-label="Export project as ZIP"
              >
                <Download />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Export ZIP</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground"
                onClick={onCollapse}
                aria-label="Collapse sidebar"
              >
                <ChevronsLeft />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Collapse sidebar</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="flex h-7 shrink-0 items-center gap-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.08em]">
        <FolderOpen className="size-3.5 shrink-0 text-muted-foreground" />
        <span className="truncate" title={project.name}>
          {project.name}
        </span>
        <span className="ml-auto rounded bg-muted px-1 py-0.5 font-mono text-[9px] font-medium text-muted-foreground">
          {project.files.length}
        </span>
      </div>

      <div
        role="list"
        aria-label="Project files"
        className="flex-1 overflow-y-auto pb-2"
      >
        {sortedFiles.map((file) => {
          const active = file.id === activeFileId;
          const isEntry = project.entryFileId === file.id;

          return (
            <div
              key={file.id}
              role="listitem"
              className={cn(
                "group relative flex h-[26px] items-center text-[12.5px] transition-colors",
                active
                  ? "bg-primary/10 text-foreground"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground",
              )}
            >
              {active ? (
                <span className="absolute left-0 top-0 h-full w-0.5 bg-primary" />
              ) : null}

              <button
                type="button"
                onClick={() => onOpenFile(file.id)}
                aria-label={`Open ${file.name}`}
                aria-current={active ? "true" : undefined}
                className="flex h-full min-w-0 flex-1 items-center gap-1.5 pl-5 pr-1 text-left outline-none focus-visible:bg-accent"
              >
                <FileIcon language={file.language} />
                <span className="truncate">{file.name}</span>
                {isEntry ? (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="ml-0.5 flex size-4 shrink-0 items-center justify-center group-hover:hidden">
                        <span className="size-1.5 rounded-full bg-emerald-500" />
                      </span>
                    </TooltipTrigger>
                    <TooltipContent side="right">Entry file</TooltipContent>
                  </Tooltip>
                ) : null}
              </button>

              <div className="flex shrink-0 items-center pr-0.5">
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      className="text-muted-foreground opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100 data-[state=open]:opacity-100"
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

      <div className="shrink-0 border-t border-editor-border p-2">
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-xs text-muted-foreground"
          onClick={() => setNewFileOpen(true)}
        >
          <Plus className="size-3.5" />
          New file
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="w-full justify-start gap-2 text-xs text-muted-foreground"
          onClick={onExportZip}
        >
          <Download className="size-3.5" />
          Export ZIP
        </Button>
      </div>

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
