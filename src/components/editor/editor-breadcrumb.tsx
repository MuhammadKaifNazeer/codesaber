"use client";

import { ChevronRight, ExternalLink } from "lucide-react";

import { FileIcon } from "@/components/editor/file-icon";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { LANGUAGE_META, type ProjectFile } from "@/lib/types";

interface EditorBreadcrumbProps {
  projectName: string;
  file: ProjectFile | null;
  onOpenExternal: () => void;
}

export function EditorBreadcrumb({
  projectName,
  file,
  onOpenExternal,
}: EditorBreadcrumbProps) {
  return (
    <div className="flex h-11 shrink-0 items-center gap-1.5 border-b border-editor-border px-3 text-[12px]">
      <span className="max-w-[180px] truncate text-muted-foreground">
        {projectName}
      </span>
      <ChevronRight className="size-3 shrink-0 text-muted-foreground/50" />
      {file ? (
        <>
          <FileIcon language={file.language} />
          <span className="truncate font-medium">{file.name}</span>
        </>
      ) : (
        <span className="truncate text-muted-foreground">No file open</span>
      )}

      <div className="ml-auto flex shrink-0 items-center gap-2">
        {file ? (
          <span className="hidden items-center gap-1.5 text-[11.5px] text-muted-foreground sm:flex">
            <FileIcon language={file.language} />
            {LANGUAGE_META[file.language].label}
          </span>
        ) : null}

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={onOpenExternal}
              aria-label="Open preview in a new tab"
              className="flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-field hover:text-foreground focus-visible:bg-field focus-visible:text-foreground"
            >
              <ExternalLink className="size-3.5" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            Open preview in a new tab
          </TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
