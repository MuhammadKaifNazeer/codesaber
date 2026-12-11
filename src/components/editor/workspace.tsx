"use client";

import * as React from "react";
import Link from "next/link";
import {
  Archive,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileCode2,
  FileDown,
  Globe2,
  Loader2,
  Play,
  Settings2,
  Square,
} from "lucide-react";
import { toast } from "sonner";

import { ActivityBar } from "@/components/editor/activity-bar";
import {
  CodeEditor,
  type CursorPosition,
} from "@/components/editor/code-editor";
import { EditorSettingsDialog } from "@/components/editor/editor-settings-dialog";
import {
  EditorTabs,
  PREVIEW_TAB_ID,
} from "@/components/editor/editor-tabs";
import { FileExplorer } from "@/components/editor/file-explorer";
import { FileIcon } from "@/components/editor/file-icon";
import { LivePreview } from "@/components/editor/live-preview";
import { StatusBar } from "@/components/editor/status-bar";
import { LogoMark } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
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
import { useEditorSettings } from "@/hooks/use-editor-settings";
import { useProjects } from "@/hooks/use-projects";
import { downloadFile, downloadProjectZip, slugify } from "@/lib/download";
import { buildPreviewHtml } from "@/lib/preview";
import { cn } from "@/lib/utils";

export function Workspace({ projectId }: { projectId: string }) {
  const { projects, loaded, updateFileContent, saveNow } = useProjects();
  const project = projects.find((entry) => entry.id === projectId);
  const { settings, update: updateSettings } = useEditorSettings();

  const [tabState, setTabState] = React.useState<{
    projectId: string;
    open: string[];
    active: string | null;
  } | null>(null);
  const [sidebarOpen, setSidebarOpen] = React.useState(
    () =>
      typeof window === "undefined" ||
      !window.matchMedia("(max-width: 767px)").matches,
  );
  const [liveServer, setLiveServer] = React.useState(false);
  const [previewHtml, setPreviewHtml] = React.useState("");
  const [previewNonce, setPreviewNonce] = React.useState(0);
  const [cursorState, setCursorState] = React.useState<{
    fileId: string;
    position: CursorPosition;
  } | null>(null);
  const [settingsOpen, setSettingsOpen] = React.useState(false);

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
  const openTabs = (storedTabs?.open ?? (defaultEntryId ? [defaultEntryId] : []))
    .filter((id) => id === PREVIEW_TAB_ID || fileIds.has(id));
  const storedActive = storedTabs?.active ?? defaultEntryId;
  const activeTabId =
    storedActive && (storedActive === PREVIEW_TAB_ID || fileIds.has(storedActive))
      ? storedActive
      : (openTabs[0] ?? null);

  const activeFile =
    project && activeTabId && activeTabId !== PREVIEW_TAB_ID
      ? (project.files.find((file) => file.id === activeTabId) ?? null)
      : null;

  const previewActive = activeTabId === PREVIEW_TAB_ID;
  const previewRequested = openTabs.includes(PREVIEW_TAB_ID);

  const cursor =
    cursorState && activeFile && cursorState.fileId === activeFile.id
      ? cursorState.position
      : null;

  const handleCursorChange = React.useCallback(
    (position: CursorPosition) => {
      if (activeFile) setCursorState({ fileId: activeFile.id, position });
    },
    [activeFile],
  );

  const setTabs = React.useCallback(
    (open: string[], active: string | null) => {
      setTabState({ projectId, open, active });
    },
    [projectId],
  );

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
    toast.success("All changes saved", { id: "codeforge-save" });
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
    setTabs(
      openTabs.includes(PREVIEW_TAB_ID)
        ? openTabs
        : [...openTabs, PREVIEW_TAB_ID],
      PREVIEW_TAB_ID,
    );
    setPreviewHtml(buildPreviewHtml(project));
    setPreviewNonce((value) => value + 1);
    toast.success("Live server running", {
      description: "Your preview updates as you type.",
    });
  }, [project, liveServer, openTabs, setTabs]);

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
    if (!activeFile) {
      toast.error("Open a file to download it");
      return;
    }
    saveNow();
    downloadFile(activeFile);
    toast.success("Download started", { description: activeFile.name });
  }, [activeFile, saveNow]);

  const handleOpenFile = React.useCallback(
    (fileId: string) => {
      setTabs(
        openTabs.includes(fileId) ? openTabs : [...openTabs, fileId],
        fileId,
      );
      if (
        typeof window !== "undefined" &&
        window.matchMedia("(max-width: 767px)").matches
      ) {
        setSidebarOpen(false);
      }
    },
    [openTabs, setTabs],
  );

  const handleSelectTab = React.useCallback(
    (tabId: string) => {
      setTabs(openTabs, tabId);
    },
    [openTabs, setTabs],
  );

  const handleCloseTab = React.useCallback(
    (tabId: string) => {
      const index = openTabs.indexOf(tabId);
      if (index === -1) return;
      const next = openTabs.filter((id) => id !== tabId);
      const nextActive =
        activeTabId === tabId
          ? (next[Math.max(0, index - 1)] ?? next[0] ?? null)
          : activeTabId;
      setTabs(next, nextActive);
      if (tabId === PREVIEW_TAB_ID) setLiveServer(false);
    },
    [openTabs, activeTabId, setTabs],
  );

  const handleCloseAll = React.useCallback(() => {
    setTabs([], null);
    setLiveServer(false);
  }, [setTabs]);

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
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [handleSave]);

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
            This project may have been deleted, or it was created in a
            different browser. Projects are stored locally.
          </p>
          <Button asChild className="mt-6">
            <Link href="/dashboard">Back to dashboard</Link>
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
              <Link href="/dashboard" aria-label="Back to dashboard">
                <ChevronLeft />
              </Link>
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Dashboard</TooltipContent>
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
            ) : activeFile ? (
              <>
                <FileIcon language={activeFile.language} />
                <span className="max-w-[160px] truncate">
                  {activeFile.name}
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
                disabled={!activeFile}
              >
                <FileDown />
                {activeFile ? `Download ${activeFile.name}` : "Download file"}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <ThemeToggle />

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                className="hidden text-muted-foreground sm:inline-flex"
                onClick={() => setSettingsOpen(true)}
                aria-label="Editor settings"
              >
                <Settings2 />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Editor settings</TooltipContent>
          </Tooltip>
        </div>
      </header>

      <div className="relative flex min-h-0 flex-1">
        <ActivityBar
          sidebarOpen={sidebarOpen}
          live={liveServer}
          onToggleSidebar={() => setSidebarOpen((value) => !value)}
          onGoLive={handleGoLive}
          onExport={handleExportZip}
          onOpenSettings={() => setSettingsOpen(true)}
        />

        {sidebarOpen ? (
          <FileExplorer
            project={project}
            activeFileId={activeFile?.id ?? null}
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
            live={liveServer}
            onSelect={handleSelectTab}
            onClose={handleCloseTab}
            onCloseAll={handleCloseAll}
          />

          <div className="min-h-0 flex-1">
            {previewActive ? (
              <LivePreview
                html={previewHtml}
                live={liveServer}
                nonce={previewNonce}
                projectId={project.id}
                projectName={project.name}
                onRefresh={handleRefreshPreview}
                onToggleLive={handleGoLive}
                onOpenExternal={handleOpenExternal}
              />
            ) : activeFile ? (
              <CodeEditor
                file={activeFile}
                fontSize={settings.fontSize}
                wordWrap={settings.wordWrap}
                minimap={settings.minimap}
                tabSize={settings.tabSize}
                onChange={(value) =>
                  updateFileContent(project.id, activeFile.id, value)
                }
                onCursorChange={handleCursorChange}
                onSave={handleSave}
              />
            ) : (
              <div className="flex h-full flex-col items-center justify-center gap-3 bg-editor px-6 text-center">
                <div className="flex size-12 items-center justify-center rounded-xl border bg-chrome text-muted-foreground">
                  <FileCode2 className="size-5" />
                </div>
                <h2 className="text-sm font-semibold">No file open</h2>
                <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
                  Pick a file from the explorer, or start the live server to see
                  your project in the preview.
                </p>
                <div className="mt-1 flex items-center gap-2">
                  {entryFile ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleOpenEntry}
                    >
                      Open {entryFile.name}
                    </Button>
                  ) : null}
                  <Button size="sm" onClick={handleGoLive}>
                    <Play className="size-3 fill-current" />
                    Go Live
                  </Button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      <StatusBar
        live={liveServer}
        language={activeFile?.language ?? null}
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
    </div>
  );
}
