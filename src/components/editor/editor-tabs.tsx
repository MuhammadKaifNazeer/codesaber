"use client";

import * as React from "react";
import { Globe2, MoreHorizontal, X } from "lucide-react";

import { FileIcon } from "@/components/editor/file-icon";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import type { ProjectFile } from "@/lib/types";

export const PREVIEW_TAB_ID = "__preview__";

interface EditorTabsProps {
  files: ProjectFile[];
  openFileIds: string[];
  previewOpen: boolean;
  activeTabId: string | null;
  live: boolean;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onCloseAll: () => void;
}

export function EditorTabs({
  files,
  openFileIds,
  previewOpen,
  activeTabId,
  live,
  onSelect,
  onClose,
  onCloseAll,
}: EditorTabsProps) {
  const activeRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
    activeRef.current?.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: "smooth",
    });
  }, [activeTabId]);

  const openFiles = openFileIds
    .map((id) => files.find((file) => file.id === id))
    .filter((file): file is ProjectFile => Boolean(file));

  const totalTabs = openFiles.length + (previewOpen ? 1 : 0);

  return (
    <div className="flex h-9 min-w-0 shrink-0 items-stretch border-b border-editor-border bg-tabbar">
      <div className="no-scrollbar flex min-w-0 flex-1 items-stretch overflow-x-auto">
        {openFiles.map((file) => {
          const active = activeTabId === file.id;
          return (
            <div
              key={file.id}
              ref={active ? activeRef : undefined}
              role="tab"
              aria-selected={active}
              tabIndex={0}
              onClick={() => onSelect(file.id)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  onSelect(file.id);
                }
              }}
              onAuxClick={(event) => {
                if (event.button === 1) {
                  event.preventDefault();
                  onClose(file.id);
                }
              }}
              className={cn(
                "group relative flex h-full min-w-0 max-w-[200px] shrink-0 cursor-pointer items-center gap-1.5 border-r border-editor-border px-3 text-xs outline-none transition-colors focus-visible:bg-accent/70",
                active
                  ? "bg-editor text-foreground"
                  : "bg-tabbar text-muted-foreground hover:bg-accent/60 hover:text-foreground",
              )}
              title={file.name}
            >
              {active ? (
                <span className="absolute inset-x-0 top-0 h-0.5 bg-primary" />
              ) : null}
              <FileIcon language={file.language} />
              <span className="truncate">{file.name}</span>
              <button
                type="button"
                onClick={(event) => {
                  event.stopPropagation();
                  onClose(file.id);
                }}
                onPointerDown={(event) => event.stopPropagation()}
                className={cn(
                  "ml-auto flex size-4 shrink-0 items-center justify-center rounded-sm outline-none transition-all hover:bg-foreground/10 focus-visible:bg-foreground/10",
                  active
                    ? "opacity-60 hover:opacity-100"
                    : "opacity-0 group-hover:opacity-70 group-focus-within:opacity-100",
                )}
                aria-label={`Close ${file.name}`}
              >
                <X className="size-3" />
              </button>
            </div>
          );
        })}

        {previewOpen ? (
          <div
            ref={activeTabId === PREVIEW_TAB_ID ? activeRef : undefined}
            role="tab"
            aria-selected={activeTabId === PREVIEW_TAB_ID}
            tabIndex={0}
            onClick={() => onSelect(PREVIEW_TAB_ID)}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                onSelect(PREVIEW_TAB_ID);
              }
            }}
            onAuxClick={(event) => {
              if (event.button === 1) {
                event.preventDefault();
                onClose(PREVIEW_TAB_ID);
              }
            }}
            className={cn(
              "group relative flex h-full min-w-0 max-w-[200px] shrink-0 cursor-pointer items-center gap-1.5 border-r border-editor-border px-3 text-xs outline-none transition-colors focus-visible:bg-accent/70",
              activeTabId === PREVIEW_TAB_ID
                ? "bg-editor text-foreground"
                : "bg-tabbar text-muted-foreground hover:bg-accent/60 hover:text-foreground",
            )}
          >
            {activeTabId === PREVIEW_TAB_ID ? (
              <span className="absolute inset-x-0 top-0 h-0.5 bg-emerald-500" />
            ) : null}
            <Globe2
              className={cn(
                "size-3.5 shrink-0",
                live ? "text-emerald-500" : "text-muted-foreground",
              )}
            />
            <span className="truncate">Live Preview</span>
            <span
              className={cn(
                "ml-0.5 size-1.5 shrink-0 rounded-full",
                live
                  ? "animate-pulse bg-emerald-500"
                  : "bg-muted-foreground/40",
              )}
            />
            <button
              type="button"
              onClick={(event) => {
                event.stopPropagation();
                onClose(PREVIEW_TAB_ID);
              }}
              onPointerDown={(event) => event.stopPropagation()}
              className={cn(
                "ml-auto flex size-4 shrink-0 items-center justify-center rounded-sm outline-none transition-all hover:bg-foreground/10 focus-visible:bg-foreground/10",
                activeTabId === PREVIEW_TAB_ID
                  ? "opacity-60 hover:opacity-100"
                  : "opacity-0 group-hover:opacity-70 group-focus-within:opacity-100",
              )}
              aria-label="Close live preview"
            >
              <X className="size-3" />
            </button>
          </div>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center border-l border-editor-border px-1">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-xs"
              className="text-muted-foreground"
              aria-label="Tab actions"
              disabled={totalTabs === 0}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            <DropdownMenuItem onSelect={onCloseAll} disabled={totalTabs === 0}>
              <X /> Close all tabs
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}
