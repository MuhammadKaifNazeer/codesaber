"use client";

import * as React from "react";
import Link from "next/link";
import {
  Archive,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  ExternalLink,
  FileCode2,
  FileDown,
  Globe2,
  Loader2,
  PanelRightClose,
  Play,
  RefreshCw,
  Square,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { ActivityBar } from "@/components/editor/activity-bar";
import {
  CodeEditor,
  type CursorPosition,
} from "@/components/editor/code-editor";
import { EditorSettingsDialog } from "@/components/editor/editor-settings-dialog";
import { ProjectSettingsDialog } from "@/components/dashboard/project-settings-dialog";
import {
  EditorTabs,
  PREVIEW_TAB_ID,
  TAB_DRAG_MIME,
  type PaneId,
} from "@/components/editor/editor-tabs";
import { FileExplorer } from "@/components/editor/file-explorer";
import { FileIcon } from "@/components/editor/file-icon";
import { LivePreview } from "@/components/editor/live-preview";
import { PublishSiteDialog } from "@/components/editor/publish-site-dialog";
import { StatusBar } from "@/components/editor/status-bar";
import { LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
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
import { useEditorSettings, type EditorSettings } from "@/hooks/use-editor-settings";
import { useProjects } from "@/hooks/use-projects";
import { downloadFile, downloadProjectZip, slugify } from "@/lib/download";
import { buildPreviewHtml } from "@/lib/preview";
import { cn } from "@/lib/utils";
import { loadWorkspace, saveWorkspace, type StoredWorkspace } from "@/lib/workspace-state";
import type { Project, ProjectFile } from "@/lib/types";

export function Workspace({ projectId }: { projectId: string }) {
  const { projects, loaded, updateFileContent, saveNow, publishProject } =
    useProjects();
  const project = projects.find((entry) => entry.id === projectId);
  const { settings, update: updateSettings } = useEditorSettings();

  // Restore the workspace once, before first paint on the client. The
  // `loaded` gate below renders a deterministic loader during hydration, so
  // reading localStorage here does not cause a hydration mismatch.
  const [restoredWorkspace] = React.useState(() => loadWorkspace(projectId));

  const [tabState, setTabState] = React.useState<{
    projectId: string;
    open: string[];
    active: string | null;
  } | null>(() =>
    restoredWorkspace
      ? {
          projectId,
          open: restoredWorkspace.open,
          active: restoredWorkspace.active,
        }
      : null,
  );
  const [sidebarOpen, setSidebarOpen] = React.useState(
    () =>
      typeof window === "undefined" ||
      !window.matchMedia("(max-width: 767px)").matches,
  );
  const [liveServer, setLiveServer] = React.useState(() =>
    Boolean(
      restoredWorkspace?.live &&
        restoredWorkspace.open.includes(PREVIEW_TAB_ID),
    ),
  );
  const [previewHtml, setPreviewHtml] = React.useState("");
  const previewInitializedRef = React.useRef(false);
  const [previewNonce, setPreviewNonce] = React.useState(0);
  const [cursorState, setCursorState] = React.useState<{
    fileId: string;
    position: CursorPosition;
  } | null>(null);
  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [projectSettingsOpen, setProjectSettingsOpen] = React.useState(false);
  const [publishOpen, setPublishOpen] = React.useState(false);
  const [updateOpen, setUpdateOpen] = React.useState(false);
  const [updatingLive, setUpdatingLive] = React.useState(false);
  const [splitView, setSplitView] = React.useState<{
    projectId: string;
    tabId: string | null;
    focused: PaneId;
  } | null>(() =>
    restoredWorkspace?.splitTabId
      ? {
          projectId,
          tabId: restoredWorkspace.splitTabId,
          focused: restoredWorkspace.splitFocused,
        }
      : null,
  );
  const [splitRatio, setSplitRatio] = React.useState(
    () => restoredWorkspace?.splitRatio ?? 50,
  );
  const [resizingSplit, setResizingSplit] = React.useState(false);
  const [dropActive, setDropActive] = React.useState(false);
  const splitContainerRef = React.useRef<HTMLDivElement | null>(null);
  const resizeCleanupRef = React.useRef<(() => void) | null>(null);

  const entryFile = React.useMemo(() => {
    if (!project) return null;
    return (
      project.files.find((file) => file.id === project.entryFileId) ??
      project.files.find((file) => file.name.toLowerCase() === "index.html") ??
      project.files.find((file) => file.language === "html") ??
      project.files[0] ??
      null
    );
  }, [project]);

  const defaultEntryId = entryFile?.id ?? null;

  // Tabs are derived from a single state object. When a project first loads
  // (or after files are renamed/deleted) the effective tabs are computed from
  // the project itself, so no syncing effect is needed.
  const fileIds = React.useMemo(
    () => new Set(project?.files.map((file) => file.id) ?? []),
    [project],
  );

  const storedTabs =
    tabState && tabState.projectId === projectId ? tabState : null;
  const openTabs = React.useMemo(
    () =>
      (storedTabs?.open ?? (defaultEntryId ? [defaultEntryId] : [])).filter(
        (id) => id === PREVIEW_TAB_ID || fileIds.has(id),
      ),
    [storedTabs, defaultEntryId, fileIds],
  );
  // `null` is meaningful here (all tabs closed); only fall back to the
  // project entry file when no tab state has been recorded yet.
  const storedActive = storedTabs ? storedTabs.active : defaultEntryId;
  const activeTabId =
    storedActive && (storedActive === PREVIEW_TAB_ID || fileIds.has(storedActive))
      ? storedActive
      : (openTabs[0] ?? null);

  const activeFile =
    project && activeTabId && activeTabId !== PREVIEW_TAB_ID
      ? (project.files.find((file) => file.id === activeTabId) ?? null)
      : null;

  const storedSplit =
    splitView && splitView.projectId === projectId ? splitView : null;
  const splitTabId =
    storedSplit?.tabId &&
    storedSplit.tabId !== activeTabId &&
    openTabs.includes(storedSplit.tabId) &&
    (storedSplit.tabId === PREVIEW_TAB_ID || fileIds.has(storedSplit.tabId))
      ? storedSplit.tabId
      : null;
  const splitOpen = Boolean(splitTabId);
  const focusedPane: PaneId =
    splitTabId && storedSplit?.focused === "split" ? "split" : "main";

  const splitFile =
    project && splitTabId && splitTabId !== PREVIEW_TAB_ID
      ? (project.files.find((file) => file.id === splitTabId) ?? null)
      : null;

  const focusedTabId = focusedPane === "split" ? splitTabId : activeTabId;
  const focusedFile = focusedPane === "split" ? splitFile : activeFile;

  const previewActive = focusedTabId === PREVIEW_TAB_ID;
  const previewRequested = openTabs.includes(PREVIEW_TAB_ID);

  const cursor =
    cursorState && focusedFile && cursorState.fileId === focusedFile.id
      ? cursorState.position
      : null;

  const handleCursorChange = React.useCallback(
    (pane: PaneId, position: CursorPosition) => {
      const file = pane === "split" ? splitFile : activeFile;
      if (file) setCursorState({ fileId: file.id, position });
    },
    [activeFile, splitFile],
  );

  const setTabs = React.useCallback(
    (open: string[], active: string | null) => {
      setTabState({ projectId, open, active });
    },
    [projectId],
  );

  const setSplit = React.useCallback(
    (tabId: string | null, focused: PaneId = "main") => {
      setSplitView({ projectId, tabId, focused });
    },
    [projectId],
  );

  // Persist workspace state immediately on tab/split/live changes so quick
  // reloads never lose open tabs, and debounce only while dragging the divider.
  const workspaceSnapshot = React.useMemo<StoredWorkspace | null>(() => {
    if (!loaded || !project) return null;
    return {
      open: openTabs,
      active: activeTabId,
      splitTabId,
      splitFocused: focusedPane,
      splitRatio,
      live: liveServer && previewRequested,
    };
  }, [
    loaded,
    project,
    openTabs,
    activeTabId,
    splitTabId,
    focusedPane,
    splitRatio,
    liveServer,
    previewRequested,
  ]);

  React.useEffect(() => {
    if (!workspaceSnapshot) return;
    if (!resizingSplit) {
      saveWorkspace(projectId, workspaceSnapshot);
      return;
    }
    const timeout = window.setTimeout(() => {
      saveWorkspace(projectId, workspaceSnapshot);
    }, 200);
    return () => window.clearTimeout(timeout);
  }, [projectId, workspaceSnapshot, resizingSplit]);

  // Build the initial preview snapshot once the project arrives from the DB
  // if the Live Preview tab was restored open across reload.
  React.useEffect(() => {
    if (!project || !previewRequested || previewInitializedRef.current) return;
    previewInitializedRef.current = true;
    setPreviewHtml(buildPreviewHtml(project));
  }, [project, previewRequested]);

  // Rebuild the preview as the user types while the live server is running.
  React.useEffect(() => {
    if (!project || !previewRequested || !liveServer) return;
    const timeout = window.setTimeout(() => {
      setPreviewHtml(buildPreviewHtml(project));
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [project, previewRequested, liveServer]);

  const handleSave = React.useCallback(() => {
    saveNow();
    toast.success("All changes saved", { id: "codesaber-save" });
  }, [saveNow]);

  const handleRefreshPreview = React.useCallback(() => {
    if (!project) return;
    setPreviewHtml(buildPreviewHtml(project));
    setPreviewNonce((value) => value + 1);
  }, [project]);

  const handleGoLive = React.useCallback(() => {
    if (!project) return;

    if (liveServer) {
      setLiveServer(false);
      toast.message("Live server stopped", {
        description: "The preview will pause until you start it again.",
      });
      return;
    }

    setLiveServer(true);
    const nextOpen = openTabs.includes(PREVIEW_TAB_ID)
      ? openTabs
      : [...openTabs, PREVIEW_TAB_ID];

    if (splitTabId === PREVIEW_TAB_ID) {
      setTabs(nextOpen, activeTabId);
      setSplit(PREVIEW_TAB_ID, "split");
    } else {
      setTabs(nextOpen, PREVIEW_TAB_ID);
      if (splitTabId) setSplit(splitTabId, "main");
    }

    setPreviewHtml(buildPreviewHtml(project));
    setPreviewNonce((value) => value + 1);
    toast.success("Live server running", {
      description: "Your preview updates as you type.",
    });
  }, [
    project,
    liveServer,
    openTabs,
    activeTabId,
    splitTabId,
    setTabs,
    setSplit,
  ]);

  const handleOpenExternal = React.useCallback(() => {
    if (!project) return;
    saveNow();
    window.open(`/preview/${project.id}`, "_blank", "noopener,noreferrer");
  }, [project, saveNow]);

  const handleExportZip = React.useCallback(() => {
    if (!project) return;
    saveNow();
    const promise = downloadProjectZip(project);
    toast.promise(promise, {
      loading: "Packaging project…",
      success: `${slugify(project.name)}.zip downloaded`,
      error: "Could not export this project",
    });
  }, [project, saveNow]);

  const handleExportActive = React.useCallback(() => {
    if (!focusedFile) {
      toast.error("Open a file to download it");
      return;
    }
    saveNow();
    downloadFile(focusedFile);
    toast.success("Download started", { description: focusedFile.name });
  }, [focusedFile, saveNow]);

  const handleCopyLiveUrl = React.useCallback(() => {
    if (!project?.publishedSlug || typeof window === "undefined") return;
    void navigator.clipboard
      .writeText(`${window.location.origin}/${project.publishedSlug}`)
      .then(() => toast.success("Live site link copied"))
      .catch(() => toast.error("Could not copy the live link"));
  }, [project]);

  const handleUpdateLive = React.useCallback(
    async (event: React.MouseEvent<HTMLButtonElement>) => {
      event.preventDefault();
      if (!project) return;
      setUpdatingLive(true);
      const result = await publishProject(project.id);
      setUpdatingLive(false);
      if (!result) return;
      setUpdateOpen(false);
      toast.success("Live site updated", {
        description: `${window.location.origin}/${result.project.publishedSlug}`,
        action: {
          label: "Open site",
          onClick: () =>
            window.open(`/${result.project.publishedSlug}`, "_blank", "noopener,noreferrer"),
        },
      });
    },
    [project, publishProject],
  );

  const activateTab = React.useCallback(
    (tabId: string) => {
      const nextOpen = openTabs.includes(tabId)
        ? openTabs
        : [...openTabs, tabId];

      if (!splitTabId) {
        setTabs(nextOpen, tabId);
        return;
      }

      if (focusedPane === "split") {
        // Selecting the tab that lives in the other pane swaps the two panes.
        if (tabId === activeTabId) {
          setTabs(nextOpen, splitTabId);
          setSplit(tabId, "split");
        } else {
          setTabs(nextOpen, activeTabId);
          setSplit(tabId, "split");
        }
      } else {
        if (tabId === splitTabId) {
          setTabs(nextOpen, splitTabId);
          setSplit(activeTabId, "main");
        } else {
          setTabs(nextOpen, tabId);
          setSplit(splitTabId, "main");
        }
      }
    },
    [
      openTabs,
      splitTabId,
      focusedPane,
      activeTabId,
      setTabs,
      setSplit,
    ],
  );

  const handleOpenFile = React.useCallback(
    (fileId: string) => {
      activateTab(fileId);
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(max-width: 767px)").matches
      ) {
        setSidebarOpen(false);
      }
    },
    [activateTab],
  );

  const handleSelectTab = React.useCallback(
    (tabId: string) => {
      activateTab(tabId);
    },
    [activateTab],
  );

  const handleCloseTab = React.useCallback(
    (tabId: string) => {
      const index = openTabs.indexOf(tabId);
      if (index === -1) return;
      const next = openTabs.filter((id) => id !== tabId);

      if (tabId === splitTabId) {
        setSplit(null, "main");
        setTabs(next, activeTabId);
      } else if (tabId === activeTabId) {
        const remaining = next.filter((id) => id !== splitTabId);
        const nextActive =
          remaining[Math.max(0, index - 1)] ?? remaining[0] ?? null;

        if (nextActive) {
          setTabs(next, nextActive);
          if (splitTabId) setSplit(splitTabId, "split");
        } else if (splitTabId) {
          // The split pane becomes the main pane when its neighbour closes.
          setTabs(next, splitTabId);
          setSplit(null, "main");
        } else {
          setTabs(next, null);
        }
      } else {
        setTabs(next, activeTabId);
      }

      if (tabId === PREVIEW_TAB_ID) setLiveServer(false);
    },
    [
      openTabs,
      activeTabId,
      splitTabId,
      setTabs,
      setSplit,
    ],
  );

  const handleCloseAll = React.useCallback(() => {
    setTabs([], null);
    setSplit(null, "main");
    setLiveServer(false);
  }, [setTabs, setSplit]);

  const handleSplitTab = React.useCallback(
    (tabId: string) => {
      if (!project) return;

      // Splitting the tab that is already on the left is not useful on its
      // own, so pair it with another open tab or the live preview.
      let target = tabId;
      if (tabId === activeTabId) {
        const companion =
          openTabs.find((id) => id !== tabId) ??
          (tabId === PREVIEW_TAB_ID ? project.files[0]?.id : PREVIEW_TAB_ID);
        if (!companion) {
          toast.message("Open another tab to split the view");
          return;
        }
        target = companion;
      }

      if (splitTabId === target) {
        setSplit(target, "split");
        return;
      }

      const nextOpen = openTabs.includes(target)
        ? openTabs
        : [...openTabs, target];
      if (!openTabs.includes(target)) {
        setTabs(nextOpen, activeTabId);
      }

      if (target === PREVIEW_TAB_ID) {
        setLiveServer(true);
        setPreviewHtml(buildPreviewHtml(project));
        setPreviewNonce((value) => value + 1);
      }

      setSplit(target, "split");
    },
    [
      project,
      activeTabId,
      openTabs,
      splitTabId,
      setTabs,
      setSplit,
    ],
  );

  const handleSplitActive = React.useCallback(() => {
    if (activeTabId) handleSplitTab(activeTabId);
  }, [activeTabId, handleSplitTab]);

  const handleCloseSplit = React.useCallback(() => {
    setSplit(null, "main");
  }, [setSplit]);

  const handleFocusPane = React.useCallback(
    (pane: PaneId) => {
      if (pane === "split" && !splitTabId) return;
      setSplit(splitTabId, pane);
    },
    [splitTabId, setSplit],
  );

  const handleSplitResizeStart = React.useCallback(
    (event: React.PointerEvent<HTMLDivElement>) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const container = splitContainerRef.current;
      if (!container) return;

      event.preventDefault();
      resizeCleanupRef.current?.();

      const rect = container.getBoundingClientRect();
      const pointerId = event.pointerId;
      const divider = event.currentTarget;

      // Keep receiving pointer events even when the cursor crosses the
      // preview iframe (without this, the iframe swallows pointerup and the
      // divider keeps following the cursor after release).
      try {
        divider.setPointerCapture(pointerId);
      } catch {
        // Pointer capture is best-effort.
      }

      const update = (clientX: number) => {
        const ratio = ((clientX - rect.left) / rect.width) * 100;
        setSplitRatio(Math.min(75, Math.max(25, ratio)));
      };

      let finished = false;

      const finish = () => {
        if (finished) return;
        finished = true;
        setResizingSplit(false);
        document.body.style.userSelect = "";
        document.body.style.cursor = "";
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        window.removeEventListener("blur", onUp);
        if (divider.hasPointerCapture?.(pointerId)) {
          divider.releasePointerCapture(pointerId);
        }
        if (resizeCleanupRef.current === finish) {
          resizeCleanupRef.current = null;
        }
      };

      const isMouse = event.pointerType === "mouse";

      function onMove(moveEvent: PointerEvent) {
        if (moveEvent.pointerId !== pointerId) return;
        // The button may have been released over another window/iframe.
        if (isMouse && moveEvent.buttons === 0) {
          finish();
          return;
        }
        update(moveEvent.clientX);
      }

      function onUp() {
        finish();
      }

      document.body.style.userSelect = "none";
      document.body.style.cursor = "col-resize";
      setResizingSplit(true);

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
      window.addEventListener("blur", onUp);

      resizeCleanupRef.current = finish;
    },
    [],
  );

  React.useEffect(() => {
    return () => {
      resizeCleanupRef.current?.();
    };
  }, []);

  const handleDragOver = React.useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      if (!event.dataTransfer.types.includes(TAB_DRAG_MIME)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      setDropActive(true);
    },
    [],
  );

  const handleDragLeave = React.useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      const nextTarget = event.relatedTarget;
      if (nextTarget instanceof Node && event.currentTarget.contains(nextTarget)) {
        return;
      }
      setDropActive(false);
    },
    [],
  );

  const handleDrop = React.useCallback(
    (event: React.DragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDropActive(false);
      const tabId = event.dataTransfer.getData(TAB_DRAG_MIME);
      if (tabId) handleSplitTab(tabId);
    },
    [handleSplitTab],
  );

  const handleOpenEntry = React.useCallback(() => {
    if (entryFile) handleOpenFile(entryFile.id);
  }, [entryFile, handleOpenFile]);

  // Workspace keyboard shortcuts.
  React.useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const mod = event.metaKey || event.ctrlKey;
      if (!mod) return;
      const key = event.key.toLowerCase();
      if (key === "s") {
        event.preventDefault();
        handleSave();
      } else if (key === "b") {
        event.preventDefault();
        setSidebarOpen((value) => !value);
      } else if (key === "\\") {
        event.preventDefault();
        handleSplitActive();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleSave, handleSplitActive]);

  if (!loaded) {
    return (
      <div className="flex h-screen items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <LogoMark className="size-10 rounded-xl" />
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading workspace…
          </div>
        </div>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="grid min-h-screen place-items-center bg-grid p-6">
        <div className="flex max-w-sm flex-col items-center rounded-2xl border bg-card px-8 py-10 text-center shadow-xl">
          <LogoMark className="size-11 rounded-xl" />
          <h1 className="mt-5 text-xl font-semibold tracking-tight">
            Project not found
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            This project may have been deleted, or you do not have access to it.
          </p>
          <Button asChild className="mt-6">
            <Link href="/dashboard">Back to your profile</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-editor text-foreground">
      <header className="flex h-11 shrink-0 items-center gap-2 border-b border-editor-border bg-chrome px-2.5">
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              asChild
              variant="ghost"
              size="icon-xs"
              className="text-muted-foreground"
            >
              <Link href="/dashboard" aria-label="Back to your profile">
                <ChevronLeft />
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Your profile</TooltipContent>
        </Tooltip>

        <LogoMark className="size-5 rounded-md" />

        <div className="flex min-w-0 items-center gap-1.5 text-xs">
          <span
            className="max-w-[150px] truncate font-medium"
            title={project.name}
          >
            {project.name}
          </span>
          <ChevronRight className="size-3 shrink-0 text-muted-foreground/60" />
          <span className="hidden min-w-0 items-center gap-1.5 text-muted-foreground sm:flex">
            {previewActive ? (
              <>
                <Globe2 className="size-3.5 shrink-0" />
                Live Preview
              </>
            ) : focusedFile ? (
              <>
                <FileIcon language={focusedFile.language} />
                <span className="max-w-[160px] truncate">
                  {focusedFile.name}
                </span>
              </>
            ) : (
              "No file open"
            )}
          </span>
        </div>

        <div className="ml-auto flex items-center gap-1">
          <Button
            size="sm"
            variant={liveServer ? "outline" : "default"}
            onClick={handleGoLive}
            className={cn(
              liveServer &&
                "border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-400",
            )}
            aria-pressed={liveServer}
          >
            {liveServer ? (
              <Square className="size-3 fill-current" />
            ) : (
              <Play className="size-3 fill-current" />
            )}
            <span className="hidden sm:inline">
              {liveServer ? "Stop" : "Go Live"}
            </span>
            {liveServer ? (
              <span className="relative ml-0.5 flex size-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex size-1.5 rounded-full bg-emerald-500" />
              </span>
            ) : null}
          </Button>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="text-muted-foreground"
                onClick={handleOpenExternal}
                aria-label="Open preview in a new tab"
              >
                <ExternalLink />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              Open preview in a new tab
            </TooltipContent>
          </Tooltip>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="gap-1">
                <Download className="size-3.5" />
                <span className="hidden md:inline">Export</span>
                <ChevronDown className="size-3 opacity-60" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
              <DropdownMenuItem onSelect={handleExportZip}>
                <Archive /> Download project (.zip)
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onSelect={handleExportActive}
                disabled={!focusedFile}
              >
                <FileDown />
                {focusedFile
                  ? `Download ${focusedFile.name}`
                  : "Download file"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <ThemeToggle />

          {project.publishedSlug ? (
            <div className="flex items-center">
              <Button
                size="sm"
                variant="outline"
                className="rounded-r-none border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-600 dark:text-emerald-400 dark:hover:text-emerald-400"
                onClick={() => setUpdateOpen(true)}
              >
                <RefreshCw className="size-3.5" />
                <span className="hidden sm:inline">Update</span>
              </Button>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    size="icon-sm"
                    variant="outline"
                    className="rounded-l-none border-l-0 border-emerald-500/40 text-emerald-600 hover:bg-emerald-500/10 hover:text-emerald-600 dark:text-emerald-400"
                    aria-label="Published site options"
                  >
                    <ChevronDown className="size-3.5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuItem asChild>
                    <a
                      href={`/${project.publishedSlug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink /> View live site
                    </a>
                  </DropdownMenuItem>
                  <DropdownMenuItem onSelect={handleCopyLiveUrl}>
                    <Copy /> Copy live link
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          ) : (
            <Button size="sm" onClick={() => setPublishOpen(true)}>
              <Globe2 className="size-3.5" />
              <span className="hidden sm:inline">Publish</span>
            </Button>
          )}
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        <ActivityBar
          sidebarOpen={sidebarOpen}
          live={liveServer}
          onToggleSidebar={() => setSidebarOpen((value) => !value)}
          onGoLive={handleGoLive}
          onExport={handleExportZip}
          onOpenProjectSettings={() => setProjectSettingsOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        {sidebarOpen ? (
          <FileExplorer
            project={project}
            activeFileId={focusedFile?.id ?? null}
            onOpenFile={handleOpenFile}
            onExportZip={handleExportZip}
            onCollapse={() => setSidebarOpen(false)}
            className="absolute inset-y-0 left-12 z-30 w-60 shadow-2xl md:static md:w-56 md:shadow-none"
          />
        ) : null}

        <main className="flex min-w-0 flex-1 flex-col">
          <EditorTabs
            files={project.files}
            openFileIds={openTabs.filter((id) => id !== PREVIEW_TAB_ID)}
            previewOpen={previewRequested}
            activeTabId={activeTabId}
            splitTabId={splitTabId}
            focusedPane={focusedPane}
            live={liveServer}
            onSelect={handleSelectTab}
            onClose={handleCloseTab}
            onCloseAll={handleCloseAll}
            onSplit={handleSplitTab}
            onCloseSplit={handleCloseSplit}
          />

          <div
            ref={splitContainerRef}
            className="relative flex min-h-0 flex-1"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <WorkspacePane
              project={project}
              file={activeFile}
              isPreview={activeTabId === PREVIEW_TAB_ID}
              header={splitOpen}
              paneLabel="Left"
              focused={focusedPane === "main"}
              live={liveServer}
              previewHtml={previewHtml}
              previewNonce={previewNonce}
              settings={settings}
              entryFile={entryFile}
              style={
                splitOpen
                  ? { flexGrow: splitRatio, flexBasis: 0 }
                  : undefined
              }
              onFocus={() => handleFocusPane("main")}
              onChange={(value) => {
                if (activeFile) {
                  updateFileContent(project.id, activeFile.id, value);
                }
              }}
              onCursorChange={(position) =>
                handleCursorChange("main", position)
              }
              onSave={handleSave}
              onRefreshPreview={handleRefreshPreview}
              onToggleLive={handleGoLive}
              onOpenExternal={handleOpenExternal}
              onOpenEntry={handleOpenEntry}
              onGoLive={handleGoLive}
            />

            {splitOpen ? (
              <>
                <div
                  role="separator"
                  aria-orientation="vertical"
                  aria-label="Resize split view"
                  aria-valuemin={25}
                  aria-valuemax={75}
                  aria-valuenow={Math.round(splitRatio)}
                  onPointerDown={handleSplitResizeStart}
                  className="group relative z-10 -mx-px w-1 shrink-0 touch-none cursor-col-resize bg-editor-border transition-colors hover:bg-primary/60 data-[resizing=true]:bg-primary"
                  data-resizing={resizingSplit}
                >
                  <span className="absolute inset-y-0 -left-1 -right-1" />
                </div>

                <WorkspacePane
                  project={project}
                  file={splitFile}
                  isPreview={splitTabId === PREVIEW_TAB_ID}
                  header
                  paneLabel="Right"
                  focused={focusedPane === "split"}
                  live={liveServer}
                  previewHtml={previewHtml}
                  previewNonce={previewNonce}
                  settings={settings}
                  entryFile={entryFile}
                  style={{ flexGrow: 100 - splitRatio, flexBasis: 0 }}
                  onFocus={() => handleFocusPane("split")}
                  onChange={(value) => {
                    if (splitFile) {
                      updateFileContent(project.id, splitFile.id, value);
                    }
                  }}
                  onCursorChange={(position) =>
                    handleCursorChange("split", position)
                  }
                  onSave={handleSave}
                  onRefreshPreview={handleRefreshPreview}
                  onToggleLive={handleGoLive}
                  onOpenExternal={handleOpenExternal}
                  onOpenEntry={handleOpenEntry}
                  onGoLive={handleGoLive}
                  onCloseSplit={handleCloseSplit}
                  paneKey="split"
                />
              </>
            ) : null}

            {dropActive ? (
              <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center border-2 border-dashed border-primary/60 bg-primary/5 backdrop-blur-[1px]">
                <div className="flex items-center gap-2 rounded-lg border bg-background/90 px-3 py-2 text-xs font-medium shadow-lg">
                  <PanelRightClose className="size-4 text-primary" />
                  Drop to open this tab side by side
                </div>
              </div>
            ) : null}
          </div>
        </main>
      </div>

      <PublishSiteDialog
        project={project}
        open={publishOpen}
        onOpenChange={setPublishOpen}
      />

      <AlertDialog open={updateOpen} onOpenChange={setUpdateOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Update the live site?</AlertDialogTitle>
            <AlertDialogDescription>
              This replaces{" "}
              <span className="font-mono text-foreground">
                /{project.publishedSlug}
              </span>{" "}
              with your current code. Visitors will see the new version
              immediately.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={updatingLive}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleUpdateLive}
              disabled={updatingLive}
            >
              {updatingLive ? (
                <Loader2 className="animate-spin" />
              ) : (
                <RefreshCw />
              )}
              {updatingLive ? "Updating…" : "Update live site"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {resizingSplit ? (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[100] cursor-col-resize touch-none select-none"
        />
      ) : null}

      <StatusBar
        live={liveServer}
        language={focusedFile?.language ?? null}
        cursor={cursor}
        tabSize={settings.tabSize}
        previewActive={previewActive}
      />

      <EditorSettingsDialog
        open={settingsOpen}
        onOpenChange={setSettingsOpen}
        settings={settings}
        onUpdate={updateSettings}
      />

      <ProjectSettingsDialog
        project={project}
        open={projectSettingsOpen}
        onOpenChange={setProjectSettingsOpen}
      />
    </div>
  );
}

interface WorkspacePaneProps {
  project: Project;
  file: ProjectFile | null;
  isPreview: boolean;
  header: boolean;
  paneLabel: string;
  focused: boolean;
  live: boolean;
  previewHtml: string;
  previewNonce: number;
  settings: EditorSettings;
  entryFile: ProjectFile | null;
  style?: React.CSSProperties;
  paneKey?: string;
  onFocus: () => void;
  onChange: (value: string) => void;
  onCursorChange: (position: CursorPosition) => void;
  onSave: () => void;
  onRefreshPreview: () => void;
  onToggleLive: () => void;
  onOpenExternal: () => void;
  onOpenEntry: () => void;
  onGoLive: () => void;
  onCloseSplit?: () => void;
}

function WorkspacePane({
  project,
  file,
  isPreview,
  header,
  paneLabel,
  focused,
  live,
  previewHtml,
  previewNonce,
  settings,
  entryFile,
  style,
  paneKey,
  onFocus,
  onChange,
  onCursorChange,
  onSave,
  onRefreshPreview,
  onToggleLive,
  onOpenExternal,
  onOpenEntry,
  onGoLive,
  onCloseSplit,
}: WorkspacePaneProps) {
  const label = isPreview ? "Live Preview" : (file?.name ?? "Empty pane");

  return (
    <section
      style={style}
      onPointerDownCapture={onFocus}
      aria-label={`${paneLabel} pane: ${label}`}
      className={cn(
        "flex min-h-0 min-w-0 flex-1 flex-col bg-editor",
        focused && header && "ring-1 ring-inset ring-primary/40",
      )}
    >
      {header ? (
        <div className="flex h-7 shrink-0 items-center gap-1.5 border-b border-editor-border bg-chrome px-2 text-[11px]">
          <span className="text-[9px] font-semibold uppercase tracking-[0.12em] text-muted-foreground/70">
            {paneLabel}
          </span>
          <span className="text-muted-foreground/30">/</span>
          {isPreview ? (
            <Globe2
              className={cn(
                "size-3.5 shrink-0",
                live ? "text-emerald-500" : "text-muted-foreground",
              )}
            />
          ) : file ? (
            <FileIcon language={file.language} />
          ) : null}
          <span className="min-w-0 truncate font-medium">{label}</span>
          {isPreview && !live ? (
            <span className="rounded bg-red-500/10 px-1 text-[9px] font-medium text-red-500">
              stopped
            </span>
          ) : null}
          {focused ? (
            <span className="ml-auto flex shrink-0 items-center gap-1 text-[9px] font-medium text-primary">
              <span className="size-1 rounded-full bg-primary" />
              focused
            </span>
          ) : (
            <span className="ml-auto" />
          )}
          {onCloseSplit ? (
            <Button
              variant="ghost"
              size="icon-xs"
              className="-mr-1 text-muted-foreground hover:text-foreground"
              onClick={onCloseSplit}
              aria-label="Close split view"
            >
              <X className="size-3" />
            </Button>
          ) : null}
        </div>
      ) : null}

      <div className="min-h-0 flex-1">
        {isPreview ? (
          <LivePreview
            html={previewHtml}
            live={live}
            nonce={previewNonce}
            projectId={project.id}
            projectName={project.name}
            onRefresh={onRefreshPreview}
            onToggleLive={onToggleLive}
            onOpenExternal={onOpenExternal}
          />
        ) : file ? (
          <CodeEditor
            file={file}
            paneKey={paneKey}
            fontSize={settings.fontSize}
            wordWrap={settings.wordWrap}
            minimap={settings.minimap}
            tabSize={settings.tabSize}
            onChange={onChange}
            onCursorChange={onCursorChange}
            onSave={onSave}
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-3 bg-editor px-6 text-center">
            <div className="flex size-12 items-center justify-center rounded-xl border bg-chrome text-muted-foreground">
              <FileCode2 className="size-5" />
            </div>
            <h2 className="text-sm font-semibold">No file open</h2>
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
              Pick a file from the explorer, drag a tab here, or start the live
              server to see your project in the preview.
            </p>
            <div className="mt-1 flex items-center gap-2">
              {entryFile ? (
                <Button variant="outline" size="sm" onClick={onOpenEntry}>
                  Open {entryFile.name}
                </Button>
              ) : null}
              <Button size="sm" onClick={onGoLive}>
                <Play className="size-3 fill-current" />
                Go Live
              </Button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
