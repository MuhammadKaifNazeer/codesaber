"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import {
  Download,
  ExternalLink,
  FileCode2,
  FilePlus2,
  FolderOpen,
  Loader2,
  PanelRight,
  PanelRightClose,
  Play,
  RefreshCw,
  Settings,
  Settings2,
  Square,
  SunMoon,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";

import { ActivityBar } from "@/components/editor/activity-bar";
import {
  CodeEditor,
  type CursorPosition,
} from "@/components/editor/code-editor";
import { CommandPalette, type PaletteItem } from "@/components/editor/command-palette";
import { EditorBreadcrumb } from "@/components/editor/editor-breadcrumb";
import { EditorSettingsDialog } from "@/components/editor/editor-settings-dialog";
import { EditorTabs, PREVIEW_TAB_ID, TAB_DRAG_MIME, type PaneId } from "@/components/editor/editor-tabs";
import { EditorTopBar } from "@/components/editor/editor-top-bar";
import {
  FileExplorer,
  type SidebarView,
} from "@/components/editor/file-explorer";
import { FileIcon } from "@/components/editor/file-icon";
import { NewFileDialog } from "@/components/editor/file-dialogs";
import { LivePreview } from "@/components/editor/live-preview";
import { PublishSiteDialog } from "@/components/editor/publish-site-dialog";
import { StatusBar } from "@/components/editor/status-bar";
import { LogoMark } from "@/components/logo";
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
import { ProjectSettingsDialog } from "@/components/dashboard/project-settings-dialog";
import { useEditorSettings } from "@/hooks/use-editor-settings";
import { useProjects } from "@/hooks/use-projects";
import { downloadFile, downloadProjectZip, slugify } from "@/lib/download";
import { buildPreviewHtml } from "@/lib/preview";
import { LANGUAGE_META, type ProjectFile } from "@/lib/types";
import { cn } from "@/lib/utils";
import { loadWorkspace, saveWorkspace, type StoredWorkspace } from "@/lib/workspace-state";

function isDesktopViewport(): boolean {
  return (
    typeof window === "undefined" ||
    !window.matchMedia("(max-width: 1023px)").matches
  );
}

export function Workspace({ projectId }: { projectId: string }) {
  const router = useRouter();
  const { setTheme, resolvedTheme } = useTheme();
  const {
    projects,
    loaded,
    addFile,
    updateFileContent,
    saveNow,
    publishProject,
  } = useProjects();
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
  const [sidebarOpen, setSidebarOpen] = React.useState(() => isDesktopViewport());
  const [sidebarView, setSidebarView] =
    React.useState<SidebarView>("explorer");
  const [liveServer, setLiveServer] = React.useState(() =>
    restoredWorkspace ? restoredWorkspace.live : isDesktopViewport(),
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
  const [commandOpen, setCommandOpen] = React.useState(false);
  const [newFileOpen, setNewFileOpen] = React.useState(false);
  const [publishOpen, setPublishOpen] = React.useState(false);
  const [updateOpen, setUpdateOpen] = React.useState(false);
  const [updatingLive, setUpdatingLive] = React.useState(false);
  const [splitView, setSplitView] = React.useState<{
    projectId: string;
    tabId: string | null;
    focused: PaneId;
  } | null>(() => {
    if (restoredWorkspace) {
      return {
        projectId,
        // Code splits are a desktop affordance; on small screens only the
        // preview panel may open (as a full-width overlay).
        tabId:
          restoredWorkspace.splitTabId === PREVIEW_TAB_ID ||
          isDesktopViewport()
            ? restoredWorkspace.splitTabId
            : null,
        focused: restoredWorkspace.splitFocused,
      };
    }
    return {
      projectId,
      tabId: isDesktopViewport() ? PREVIEW_TAB_ID : null,
      focused: "main",
    };
  });
  const [splitRatio, setSplitRatio] = React.useState(
    () => restoredWorkspace?.splitRatio ?? 58,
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

  const fileIds = React.useMemo(
    () => new Set(project?.files.map((file) => file.id) ?? []),
    [project],
  );

  const storedTabs =
    tabState && tabState.projectId === projectId ? tabState : null;
  const openTabs = React.useMemo(
    () =>
      (storedTabs?.open ?? (defaultEntryId ? [defaultEntryId] : [])).filter(
        (id) => id !== PREVIEW_TAB_ID && fileIds.has(id),
      ),
    [storedTabs, defaultEntryId, fileIds],
  );
  const storedActive = storedTabs?.active ?? null;
  const activeTabId = storedTabs
    ? storedActive &&
      storedActive !== PREVIEW_TAB_ID &&
      fileIds.has(storedActive)
      ? storedActive
      : (openTabs[0] ?? null)
    : (defaultEntryId ?? null);

  const activeFile =
    project && activeTabId
      ? (project.files.find((file) => file.id === activeTabId) ?? null)
      : null;

  const storedSplit =
    splitView && splitView.projectId === projectId ? splitView : null;
  const splitTabId =
    storedSplit?.tabId &&
    storedSplit.tabId !== activeTabId &&
    (storedSplit.tabId === PREVIEW_TAB_ID ||
      (openTabs.includes(storedSplit.tabId) && fileIds.has(storedSplit.tabId)))
      ? storedSplit.tabId
      : null;
  const splitOpen = Boolean(splitTabId);
  const previewVisible = splitTabId === PREVIEW_TAB_ID;
  const focusedPane: PaneId =
    splitTabId && storedSplit?.focused === "split" ? "split" : "main";

  const splitFile =
    project && splitTabId && splitTabId !== PREVIEW_TAB_ID
      ? (project.files.find((file) => file.id === splitTabId) ?? null)
      : null;

  const focusedFile =
    focusedPane === "split" ? (splitFile ?? activeFile) : activeFile;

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
      live: liveServer,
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
  // if the Preview panel was restored open across reload.
  React.useEffect(() => {
    if (!project || !previewVisible || previewInitializedRef.current) return;
    previewInitializedRef.current = true;
    setPreviewHtml(buildPreviewHtml(project));
  }, [project, previewVisible]);

  // Rebuild the preview as the user types while the live preview is running.
  React.useEffect(() => {
    if (!project || !previewVisible || !liveServer) return;
    const timeout = window.setTimeout(() => {
      setPreviewHtml(buildPreviewHtml(project));
    }, 350);
    return () => window.clearTimeout(timeout);
  }, [project, previewVisible, liveServer]);

  const handleSave = React.useCallback(() => {
    saveNow();
    toast.success("All changes saved", { id: "codesaber-save" });
  }, [saveNow]);

  const handleRefreshPreview = React.useCallback(() => {
    if (!project) return;
    setPreviewHtml(buildPreviewHtml(project));
    setPreviewNonce((value) => value + 1);
  }, [project]);

  const openPreviewPanel = React.useCallback(() => {
    if (!project) return;
    setPreviewHtml(buildPreviewHtml(project));
    setPreviewNonce((value) => value + 1);
    setSplit(PREVIEW_TAB_ID, "main");
  }, [project, setSplit]);

  const handleGoLive = React.useCallback(() => {
    if (!project) return;

    if (liveServer) {
      // If the preview panel is closed, Run re-opens it instead of pausing.
      if (splitTabId !== PREVIEW_TAB_ID) {
        openPreviewPanel();
        return;
      }
      setLiveServer(false);
      toast.message("Live preview paused", {
        description: "The preview keeps the last snapshot until you run it again.",
      });
      return;
    }

    setLiveServer(true);
    if (splitTabId !== PREVIEW_TAB_ID) {
      openPreviewPanel();
    }
    setPreviewHtml(buildPreviewHtml(project));
    setPreviewNonce((value) => value + 1);
    toast.success("Live preview running", {
      description: "Your preview updates as you type.",
    });
  }, [project, liveServer, splitTabId, openPreviewPanel]);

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

  const handleDeploy = React.useCallback(() => {
    if (!project) return;
    if (project.publishedSlug) {
      setUpdateOpen(true);
    } else {
      setPublishOpen(true);
    }
  }, [project]);

  const handleShare = React.useCallback(() => {
    if (!project) return;
    if (project.publishedSlug && typeof window !== "undefined") {
      void navigator.clipboard
        .writeText(`${window.location.origin}/${project.publishedSlug}`)
        .then(() =>
          toast.success("Live site link copied", {
            description: `/${project.publishedSlug}`,
          }),
        )
        .catch(() => toast.error("Could not copy the live link"));
    } else {
      setPublishOpen(true);
    }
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
            window.open(
              `/${result.project.publishedSlug}`,
              "_blank",
              "noopener,noreferrer",
            ),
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

      if (tabId === splitTabId) {
        setTabs(nextOpen, splitTabId);
        if (activeTabId) {
          setSplit(activeTabId, "main");
        } else {
          setSplit(null, "main");
        }
        return;
      }

      setTabs(nextOpen, tabId);
      setSplit(splitTabId, "main");
    },
    [openTabs, splitTabId, activeTabId, setTabs, setSplit],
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

  const handleCloseTab = React.useCallback(
    (tabId: string) => {
      const index = openTabs.indexOf(tabId);
      if (index === -1) return;
      const next = openTabs.filter((id) => id !== tabId);

      if (tabId === splitTabId) {
        setSplit(PREVIEW_TAB_ID, "main");
        setTabs(next, tabId === activeTabId ? (next[0] ?? null) : activeTabId);
        return;
      }

      if (tabId === activeTabId) {
        const nextActive = next[Math.max(0, index - 1)] ?? next[0] ?? null;
        setTabs(next, nextActive);
        if (nextActive === splitTabId) {
          setSplit(PREVIEW_TAB_ID, "main");
        } else {
          setSplit(splitTabId, "main");
        }
        return;
      }

      setTabs(next, activeTabId);
    },
    [openTabs, activeTabId, splitTabId, setTabs, setSplit],
  );

  const handleCloseAll = React.useCallback(() => {
    setTabs([], null);
    setSplit(PREVIEW_TAB_ID, "main");
  }, [setTabs, setSplit]);

  const handleSplitTab = React.useCallback(
    (tabId: string) => {
      if (!project) return;

      // A side-by-side split is too cramped on phones; open the file in the
      // main pane instead.
      if (!isDesktopViewport()) {
        activateTab(tabId);
        return;
      }

      // Splitting the tab that is already on the left is not useful on its
      // own, so pair it with another open tab or the live preview.
      let target = tabId;
      if (tabId === activeTabId) {
        target =
          openTabs.find((id) => id !== tabId) ??
          PREVIEW_TAB_ID;
      }

      if (target === PREVIEW_TAB_ID) {
        setLiveServer(true);
        setPreviewHtml(buildPreviewHtml(project));
        setPreviewNonce((value) => value + 1);
        setSplit(PREVIEW_TAB_ID, "split");
        return;
      }

      const nextOpen = openTabs.includes(target)
        ? openTabs
        : [...openTabs, target];
      if (!openTabs.includes(target)) setTabs(nextOpen, activeTabId);
      setSplit(target, "split");
    },
    [project, activateTab, activeTabId, openTabs, setTabs, setSplit],
  );

  const handleSplitActive = React.useCallback(() => {
    if (activeTabId) handleSplitTab(activeTabId);
  }, [activeTabId, handleSplitTab]);

  const handleCloseSplit = React.useCallback(() => {
    // Closing a code split brings the preview panel back.
    setSplit(PREVIEW_TAB_ID, "main");
  }, [setSplit]);

  const handleClosePreview = React.useCallback(() => {
    setSplit(null, "main");
  }, [setSplit]);

  const handleTogglePreview = React.useCallback(() => {
    if (!project) return;
    if (splitTabId === PREVIEW_TAB_ID) {
      setSplit(null, "main");
      return;
    }
    setLiveServer(true);
    setPreviewHtml(buildPreviewHtml(project));
    setPreviewNonce((value) => value + 1);
    setSplit(PREVIEW_TAB_ID, "main");
  }, [project, splitTabId, setSplit]);

  const handleSelectView = React.useCallback(
    (view: SidebarView) => {
      if (sidebarOpen && sidebarView === view) {
        setSidebarOpen(false);
        return;
      }
      setSidebarView(view);
      setSidebarOpen(true);
    },
    [sidebarOpen, sidebarView],
  );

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
      // preview iframe (without this, the iframe swallows pointerup).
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

  const handleNewProject = React.useCallback(() => {
    router.push("/dashboard?new=1");
  }, [router]);

  const handleCreateFile = React.useCallback(
    (name: string, content: string) => {
      if (!project) return;
      const file = addFile(project.id, name, content);
      handleOpenFile(file.id);
      toast.success("File created", { description: file.name });
    },
    [project, addFile, handleOpenFile],
  );

  const paletteItems = React.useMemo<PaletteItem[]>(() => {
    if (!project) return [];

    const fileItems: PaletteItem[] = project.files.map((file) => ({
      id: `file:${file.id}`,
      group: "Files",
      label: file.name,
      hint: LANGUAGE_META[file.language].label,
      keywords: file.language,
      icon: <FileIcon language={file.language} />,
      onSelect: () => handleOpenFile(file.id),
    }));

    return [
      ...fileItems,
      {
        id: "cmd:new-file",
        group: "Commands",
        label: "New file",
        icon: <FilePlus2 className="size-3.5" />,
        onSelect: () => setNewFileOpen(true),
      },
      {
        id: "cmd:toggle-sidebar",
        group: "Commands",
        label: sidebarOpen ? "Hide sidebar" : "Show sidebar",
        hint: "⌘B",
        icon: <PanelRight className="size-3.5" />,
        onSelect: () => setSidebarOpen((value) => !value),
      },
      {
        id: "cmd:toggle-preview",
        group: "Commands",
        label: previewVisible ? "Hide preview panel" : "Show preview panel",
        icon: <PanelRight className="size-3.5" />,
        onSelect: handleTogglePreview,
      },
      {
        id: "cmd:live",
        group: "Commands",
        label: liveServer ? "Stop live preview" : "Start live preview",
        icon: liveServer ? (
          <Square className="size-3 fill-current" />
        ) : (
          <Play className="size-3.5" />
        ),
        onSelect: handleGoLive,
      },
      {
        id: "cmd:deploy",
        group: "Commands",
        label: project.publishedSlug
          ? "Update live site"
          : "Publish project",
        icon: <Upload className="size-3.5" />,
        onSelect: handleDeploy,
      },
      ...(project.publishedSlug
        ? [
            {
              id: "cmd:open-live",
              group: "Commands",
              label: "Open live site",
              icon: <ExternalLink className="size-3.5" />,
              onSelect: () =>
                window.open(
                  `/${project.publishedSlug}`,
                  "_blank",
                  "noopener,noreferrer",
                ),
            },
            {
              id: "cmd:copy-live",
              group: "Commands",
              label: "Copy live link",
              icon: <ExternalLink className="size-3.5" />,
              onSelect: handleCopyLiveUrl,
            },
          ]
        : []),
      {
        id: "cmd:export-zip",
        group: "Commands",
        label: "Download project (.zip)",
        icon: <Download className="size-3.5" />,
        onSelect: handleExportZip,
      },
      {
        id: "cmd:export-active",
        group: "Commands",
        label: focusedFile
          ? `Download ${focusedFile.name}`
          : "Download active file",
        icon: <Download className="size-3.5" />,
        onSelect: handleExportActive,
      },
      {
        id: "cmd:project-settings",
        group: "Commands",
        label: "Project settings",
        icon: <Settings className="size-3.5" />,
        onSelect: () => setProjectSettingsOpen(true),
      },
      {
        id: "cmd:editor-settings",
        group: "Commands",
        label: "Editor settings",
        icon: <Settings2 className="size-3.5" />,
        onSelect: () => setSettingsOpen(true),
      },
      {
        id: "cmd:theme",
        group: "Commands",
        label: "Toggle theme",
        icon: <SunMoon className="size-3.5" />,
        onSelect: () =>
          setTheme(resolvedTheme === "dark" ? "light" : "dark"),
      },
      {
        id: "cmd:profile",
        group: "Commands",
        label: "Back to your profile",
        icon: <UserRound className="size-3.5" />,
        onSelect: () => router.push("/dashboard"),
      },
    ];
  }, [
    project,
    handleOpenFile,
    sidebarOpen,
    previewVisible,
    handleTogglePreview,
    liveServer,
    handleGoLive,
    handleDeploy,
    handleCopyLiveUrl,
    handleExportZip,
    focusedFile,
    handleExportActive,
    resolvedTheme,
    setTheme,
    router,
  ]);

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
      } else if (key === "k") {
        event.preventDefault();
        setCommandOpen(true);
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
      <div className="flex h-screen items-center justify-center bg-canvas">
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
      <div className="grid min-h-screen place-items-center bg-canvas p-6">
        <div className="flex max-w-sm flex-col items-center rounded-2xl border border-editor-border bg-editor px-8 py-10 text-center shadow-xl">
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
    <div className="flex h-screen flex-col overflow-hidden bg-canvas text-foreground">
      <EditorTopBar
        project={project}
        projects={projects}
        live={liveServer}
        onToggleLive={handleGoLive}
        onOpenSearch={() => setCommandOpen(true)}
        onNewProject={handleNewProject}
        onOpenProjectSettings={() => setProjectSettingsOpen(true)}
        onExportZip={handleExportZip}
        onExportActive={handleExportActive}
        canExportActive={Boolean(focusedFile)}
        onDeploy={handleDeploy}
        onCopyLiveUrl={handleCopyLiveUrl}
        onShare={handleShare}
      />

      <div className="relative flex min-h-0 flex-1 gap-2.5 px-2.5 pt-4 pb-1">
        <ActivityBar
          sidebarOpen={sidebarOpen}
          view={sidebarView}
          live={liveServer}
          onSelectView={handleSelectView}
          onToggleLive={handleGoLive}
          onDeploy={handleDeploy}
          onOpenProjectSettings={() => setProjectSettingsOpen(true)}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        {sidebarOpen ? (
          <FileExplorer
            project={project}
            activeFileId={focusedFile?.id ?? null}
            view={sidebarView}
            onOpenFile={handleOpenFile}
            onExportZip={handleExportZip}
            onOpenProjectSettings={() => setProjectSettingsOpen(true)}
            onDeploy={handleDeploy}
            onCollapse={() => setSidebarOpen(false)}
            className="max-md:absolute max-md:inset-y-0 max-md:left-[98px] max-md:z-40 max-md:shadow-2xl"
          />
        ) : null}

        <div
          ref={splitContainerRef}
          className="relative flex min-h-0 min-w-0 flex-1 items-stretch"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
        >
          <section
            aria-label={activeFile ? `Editor: ${activeFile.name}` : "Editor"}
            className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-editor-border bg-editor shadow-sm dark:shadow-none"
            style={
              splitOpen
                ? { flexGrow: splitRatio, flexBasis: 0 }
                : { flexGrow: 1, flexBasis: 0 }
            }
            onPointerDownCapture={() => handleFocusPane("main")}
          >
            <EditorTabs
              files={project.files}
              openFileIds={openTabs}
              activeTabId={activeTabId}
              splitTabId={splitTabId}
              focusedPane={focusedPane}
              onSelect={activateTab}
              onClose={handleCloseTab}
              onCloseAll={handleCloseAll}
              onSplit={handleSplitTab}
              onNewFile={() => setNewFileOpen(true)}
              onTogglePreview={handleTogglePreview}
            />

            <EditorBreadcrumb
              projectName={project.name}
              file={activeFile}
              onOpenExternal={handleOpenExternal}
            />

            <div className="min-h-0 flex-1">
              {activeFile ? (
                <CodeEditor
                  file={activeFile}
                  fontSize={settings.fontSize}
                  wordWrap={settings.wordWrap}
                  minimap={settings.minimap}
                  tabSize={settings.tabSize}
                  onChange={(value) => {
                    updateFileContent(project.id, activeFile.id, value);
                  }}
                  onCursorChange={(position) =>
                    handleCursorChange("main", position)
                  }
                  onSave={handleSave}
                />
              ) : (
                <EmptyEditor
                  entryFile={entryFile}
                  onOpenEntry={handleOpenEntry}
                  onGoLive={handleGoLive}
                />
              )}
            </div>
          </section>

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
                className="group relative z-10 w-2.5 shrink-0 touch-none cursor-col-resize max-md:hidden"
                data-resizing={resizingSplit}
              >
                <span
                  className={cn(
                    "absolute inset-y-3 left-1/2 w-0.5 -translate-x-1/2 rounded-full transition-colors",
                    resizingSplit
                      ? "bg-foreground/40"
                      : "bg-transparent group-hover:bg-foreground/20",
                  )}
                />
              </div>

              <section
                aria-label={
                  previewVisible
                    ? "Live preview"
                    : splitFile
                      ? `Editor: ${splitFile.name}`
                      : "Side panel"
                }
                className="flex min-w-0 flex-col overflow-hidden rounded-xl border border-editor-border bg-editor shadow-sm max-md:absolute max-md:inset-0 max-md:z-30 max-md:shadow-2xl dark:shadow-none"
                style={{ flexGrow: 100 - splitRatio, flexBasis: 0 }}
                onPointerDownCapture={() => handleFocusPane("split")}
              >
                {previewVisible ? (
                  <LivePreview
                    html={previewHtml}
                    live={liveServer}
                    nonce={previewNonce}
                    projectId={project.id}
                    projectName={project.name}
                    publishedSlug={project.publishedSlug}
                    onRefresh={handleRefreshPreview}
                    onClose={handleClosePreview}
                    onOpenExternal={handleOpenExternal}
                  />
                ) : splitFile ? (
                  <>
                    <div className="flex h-11 shrink-0 items-center gap-2 border-b border-editor-border px-3">
                      <FileIcon language={splitFile.language} />
                      <span className="truncate text-[13px] font-medium">
                        {splitFile.name}
                      </span>
                      <span className="ml-auto font-mono text-[9.5px] tracking-[0.12em] text-muted-foreground uppercase">
                        Right pane
                      </span>
                      <button
                        type="button"
                        onClick={handleCloseSplit}
                        aria-label="Close split view"
                        className="flex size-6 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-field hover:text-foreground focus-visible:bg-field"
                      >
                        <X className="size-3.5" />
                      </button>
                    </div>
                    <div className="min-h-0 flex-1">
                      <CodeEditor
                        file={splitFile}
                        paneKey="split"
                        fontSize={settings.fontSize}
                        wordWrap={settings.wordWrap}
                        minimap={settings.minimap}
                        tabSize={settings.tabSize}
                        onChange={(value) => {
                          updateFileContent(project.id, splitFile.id, value);
                        }}
                        onCursorChange={(position) =>
                          handleCursorChange("split", position)
                        }
                        onSave={handleSave}
                      />
                    </div>
                  </>
                ) : null}
              </section>
            </>
          ) : null}

          {dropActive ? (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center rounded-xl border-2 border-dashed border-foreground/25 bg-editor/80 backdrop-blur-[1px]">
              <div className="flex items-center gap-2 rounded-lg border border-editor-border bg-editor px-3 py-2 text-xs font-medium shadow-lg">
                <PanelRightClose className="size-4 text-muted-foreground" />
                Drop to open this tab side by side
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <StatusBar
        live={liveServer}
        language={focusedFile?.language ?? null}
        cursor={cursor}
        tabSize={settings.tabSize}
        previewVisible={previewVisible}
        onOpenSource={() => {
          setSidebarView("source");
          setSidebarOpen(true);
        }}
      />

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

      <NewFileDialog
        open={newFileOpen}
        onOpenChange={setNewFileOpen}
        files={project.files}
        onCreate={handleCreateFile}
      />

      <CommandPalette
        open={commandOpen}
        onOpenChange={setCommandOpen}
        items={paletteItems}
      />
    </div>
  );
}

function EmptyEditor({
  entryFile,
  onOpenEntry,
  onGoLive,
}: {
  entryFile: ProjectFile | null;
  onOpenEntry: () => void;
  onGoLive: () => void;
}) {
  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 px-6 text-center">
      <div className="flex size-11 items-center justify-center rounded-xl border border-editor-border bg-field text-muted-foreground">
        <FileCode2 className="size-5" />
      </div>
      <h2 className="text-sm font-medium">No file open</h2>
      <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
        Pick a file from the explorer, open a tab with ⌘K, or start the live
        preview.
      </p>
      <div className="mt-1 flex items-center gap-2">
        {entryFile ? (
          <Button variant="outline" size="sm" onClick={onOpenEntry}>
            <FolderOpen />
            Open {entryFile.name}
          </Button>
        ) : null}
        <Button
          size="sm"
          onClick={onGoLive}
          className="bg-foreground text-background hover:bg-foreground/90"
        >
          <Play className="size-3 fill-current" />
          Preview
        </Button>
      </div>
    </div>
  );
}
