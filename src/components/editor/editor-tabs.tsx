"use client";

import * as React from "react";
import {
  Columns2,
  MoreHorizontal,
  PanelRight,
  Plus,
  X,
} from "lucide-react";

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
import { cn } from "@/lib/utils";
import type { ProjectFile } from "@/lib/types";

export const PREVIEW_TAB_ID = "__preview__";
export const TAB_DRAG_MIME = "application/x-codesaber-tab";

export type PaneId = "main" | "split";

interface EditorTabsProps {
  files: ProjectFile[];
  openFileIds: string[];
  activeTabId: string | null;
  splitTabId: string | null;
  focusedPane: PaneId;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onCloseAll: () => void;
  onSplit: (id: string) => void;
  onNewFile: () => void;
  onTogglePreview: () => void;
}

export function EditorTabs({
  files,
  openFileIds,
  activeTabId,
  splitTabId,
  focusedPane,
  onSelect,
  onClose,
  onCloseAll,
  onSplit,
  onNewFile,
  onTogglePreview,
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

  function paneFor(tabId: string): PaneId | null {
    if (activeTabId === tabId) return "main";
    if (splitTabId === tabId) return "split";
    return null;
  }

  return (
    <div className="flex h-11 min-w-0 shrink-0 items-center gap-1.5 border-b border-editor-border px-2">
      <div className="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto">
        {openFiles.map((file) => (
          <TabItem
            key={file.id}
            tabId={file.id}
            name={file.name}
            pane={paneFor(file.id)}
            focused={paneFor(file.id) === focusedPane}
            onSelect={onSelect}
            onClose={onClose}
            activeRef={activeTabId === file.id ? activeRef : undefined}
            onDragStart={(event) => {
              event.dataTransfer.setData(TAB_DRAG_MIME, file.id);
              event.dataTransfer.effectAllowed = "move";
            }}
          >
            <FileIcon language={file.language} />
          </TabItem>
        ))}

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={onNewFile}
              aria-label="New file"
              className="flex size-7 shrink-0 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-field hover:text-foreground focus-visible:bg-field focus-visible:text-foreground"
            >
              <Plus className="size-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">New file</TooltipContent>
        </Tooltip>
      </div>

      <div className="flex shrink-0 items-center">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon-xs"
              className="text-muted-foreground"
              aria-label="Tab actions"
              disabled={openFiles.length === 0}
            >
              <MoreHorizontal />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem
              onSelect={() => {
                if (activeTabId) onSplit(activeTabId);
              }}
              disabled={!activeTabId}
            >
              <Columns2 /> Open active tab to the side
            </DropdownMenuItem>
            <DropdownMenuItem onSelect={onTogglePreview}>
              <PanelRight /> Toggle preview panel
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={onCloseAll}
              disabled={openFiles.length === 0}
            >
              <X /> Close all tabs
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  );
}

function TabItem({
  tabId,
  name,
  pane,
  focused,
  activeRef,
  children,
  onSelect,
  onClose,
  onDragStart,
}: {
  tabId: string;
  name: string;
  pane: PaneId | null;
  focused: boolean;
  activeRef?: React.Ref<HTMLDivElement>;
  children: React.ReactNode;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onDragStart: (event: React.DragEvent<HTMLDivElement>) => void;
}) {
  const active = pane !== null;
  const showClose = active
    ? "opacity-60 group-hover:opacity-100"
    : "opacity-0 group-hover:opacity-70 group-focus-within:opacity-100";

  return (
    <div
      ref={activeRef}
      role="tab"
      aria-selected={active}
      data-pane={pane ?? undefined}
      tabIndex={0}
      draggable
      onDragStart={onDragStart}
      onClick={(event) => {
        if (
          event.target instanceof Node &&
          !event.currentTarget.contains(event.target)
        ) {
          return;
        }
        onSelect(tabId);
      }}
      onKeyDown={(event) => {
        if (
          event.target instanceof Node &&
          !event.currentTarget.contains(event.target)
        ) {
          return;
        }
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          onSelect(tabId);
        }
      }}
      onAuxClick={(event) => {
        if (event.button === 1) {
          event.preventDefault();
          onClose(tabId);
        }
      }}
      className={cn(
        "group flex h-8 max-w-[200px] min-w-0 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border px-2.5 text-[12.5px] outline-none transition-colors focus-visible:bg-field",
        active
          ? focused
            ? "border-editor-border bg-active text-foreground"
            : "border-editor-border bg-active/60 text-foreground/85"
          : "border-transparent text-muted-foreground hover:bg-field hover:text-foreground",
      )}
      title={`${name}${pane ? ` · ${pane === "main" ? "left pane" : "right pane"}` : ""}`}
    >
      {children}
      <span className="truncate">{name}</span>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onClose(tabId);
        }}
        onPointerDown={(event) => event.stopPropagation()}
        className={cn(
          "ml-0.5 flex size-4 shrink-0 items-center justify-center rounded-sm outline-none transition-all hover:bg-foreground/10 focus-visible:bg-foreground/10",
          showClose,
        )}
        aria-label={`Close ${name}`}
      >
        <X className="size-3" />
      </button>
    </div>
  );
}
