"use client";

import * as React from "react";
import {
  Columns2,
  Globe2,
  MoreHorizontal,
  PanelRightClose,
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
import { cn } from "@/lib/utils";
import type { ProjectFile } from "@/lib/types";

export const PREVIEW_TAB_ID = "__preview__";
export const TAB_DRAG_MIME = "application/x-codeforge-tab";

export type PaneId = "main" | "split";

interface EditorTabsProps {
  files: ProjectFile[];
  openFileIds: string[];
  previewOpen: boolean;
  activeTabId: string | null;
  splitTabId: string | null;
  focusedPane: PaneId;
  live: boolean;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onCloseAll: () => void;
  onSplit: (id: string) => void;
  onCloseSplit: () => void;
}

export function EditorTabs({
  files,
  openFileIds,
  previewOpen,
  activeTabId,
  splitTabId,
  focusedPane,
  live,
  onSelect,
  onClose,
  onCloseAll,
  onSplit,
  onCloseSplit,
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

  function paneFor(tabId: string): PaneId | null {
    if (activeTabId === tabId) return "main";
    if (splitTabId === tabId) return "split";
    return null;
  }

  return (
    <div className="flex h-9 min-w-0 shrink-0 items-stretch border-b border-editor-border bg-tabbar">
      <div className="no-scrollbar flex min-w-0 flex-1 items-stretch overflow-x-auto">
        {openFiles.map((file) => (
          <TabItem
            key={file.id}
            tabId={file.id}
            name={file.name}
            pane={paneFor(file.id)}
            focused={paneFor(file.id) === focusedPane}
            onSelect={onSelect}
            onClose={onClose}
            onSplit={onSplit}
            activeRef={activeTabId === file.id ? activeRef : undefined}
            onDragStart={(event) => {
              event.dataTransfer.setData(TAB_DRAG_MIME, file.id);
              event.dataTransfer.effectAllowed = "move";
            }}
          >
            <FileIcon language={file.language} />
          </TabItem>
        ))}

        {previewOpen ? (
          <TabItem
            tabId={PREVIEW_TAB_ID}
            name="Live Preview"
            pane={paneFor(PREVIEW_TAB_ID)}
            focused={paneFor(PREVIEW_TAB_ID) === focusedPane}
            onSelect={onSelect}
            onClose={onClose}
            onSplit={onSplit}
            activeRef={
              activeTabId === PREVIEW_TAB_ID ? activeRef : undefined
            }
            previewLive={live}
            preview
            onDragStart={(event) => {
              event.dataTransfer.setData(TAB_DRAG_MIME, PREVIEW_TAB_ID);
              event.dataTransfer.effectAllowed = "move";
            }}
          >
            <Globe2
              className={cn(
                "size-3.5 shrink-0",
                live ? "text-emerald-500" : "text-muted-foreground",
              )}
            />
          </TabItem>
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
          <DropdownMenuContent align="end" className="w-56">
            <DropdownMenuItem
              onSelect={() => {
                if (activeTabId) onSplit(activeTabId);
              }}
              disabled={!activeTabId}
            >
              <Columns2 /> Split active tab
            </DropdownMenuItem>
            <DropdownMenuItem
              onSelect={onCloseSplit}
              disabled={!splitTabId}
            >
              <PanelRightClose /> Close split view
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onSelect={onCloseAll} disabled={totalTabs === 0}>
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
  preview = false,
  previewLive = false,
  activeRef,
  children,
  onSelect,
  onClose,
  onSplit,
  onDragStart,
}: {
  tabId: string;
  name: string;
  pane: PaneId | null;
  focused: boolean;
  preview?: boolean;
  previewLive?: boolean;
  activeRef?: React.Ref<HTMLDivElement>;
  children: React.ReactNode;
  onSelect: (id: string) => void;
  onClose: (id: string) => void;
  onSplit: (id: string) => void;
  onDragStart: (event: React.DragEvent<HTMLDivElement>) => void;
}) {
  const active = pane !== null;
  const showActions = active ? "opacity-60 hover:opacity-100" : "opacity-0 group-hover:opacity-70 group-focus-within:opacity-100";

  const accentClass =
    pane === "main"
      ? focused
        ? "bg-primary"
        : "bg-primary/50"
      : "bg-primary/35";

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
        // Radix renders menu content in a portal, but React events still
        // bubble through this tab. Ignore clicks that originate outside it.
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
        "group relative flex h-full min-w-0 max-w-[210px] shrink-0 cursor-pointer items-center gap-1.5 border-r border-editor-border px-3 text-xs outline-none transition-colors focus-visible:bg-accent/70",
        active
          ? focused
            ? "bg-editor text-foreground"
            : "bg-editor/70 text-foreground/75"
          : "bg-tabbar text-muted-foreground hover:bg-accent/60 hover:text-foreground",
      )}
      title={`${name}${pane ? ` · ${pane === "main" ? "left pane" : "right pane"}` : ""}`}
    >
      {active ? (
        <span
          className={cn("absolute inset-x-0 top-0 h-0.5", accentClass)}
        />
      ) : null}
      {children}
      <span className="truncate">{name}</span>
      {preview && pane ? (
        <span
          className={cn(
            "ml-0.5 size-1.5 shrink-0 rounded-full",
            previewLive
              ? "animate-pulse bg-emerald-500"
              : "bg-red-500/70",
          )}
        />
      ) : null}

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            type="button"
            onClick={(event) => event.stopPropagation()}
            onPointerDown={(event) => event.stopPropagation()}
            className={cn(
              "ml-auto flex size-4 shrink-0 items-center justify-center rounded-sm outline-none transition-all hover:bg-foreground/10 focus-visible:bg-foreground/10",
              showActions,
            )}
            aria-label={`Actions for ${name}`}
          >
            <MoreHorizontal className="size-3" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="start"
          className="w-48"
          onClick={(event) => event.stopPropagation()}
          onPointerDown={(event) => event.stopPropagation()}
        >
          <DropdownMenuItem onSelect={() => onSplit(tabId)}>
            <Columns2 /> Open to the side
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onSelect={() => onClose(tabId)}>
            <X /> Close tab
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          onClose(tabId);
        }}
        onPointerDown={(event) => event.stopPropagation()}
        className={cn(
          "flex size-4 shrink-0 items-center justify-center rounded-sm outline-none transition-all hover:bg-foreground/10 focus-visible:bg-foreground/10",
          showActions,
        )}
        aria-label={`Close ${name}`}
      >
        <X className="size-3" />
      </button>
    </div>
  );
}
