"use client";

import {
  Files,
  GitBranch,
  Play,
  Search,
  Settings,
  Settings2,
  Upload,
} from "lucide-react";

import { ThemeToggle } from "@/components/theme-toggle";
import type { SidebarView } from "@/components/editor/file-explorer";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ActivityBarProps {
  sidebarOpen: boolean;
  view: SidebarView;
  live: boolean;
  onSelectView: (view: SidebarView) => void;
  onToggleLive: () => void;
  onDeploy: () => void;
  onOpenProjectSettings: () => void;
  onOpenSettings: () => void;
}

function ActivityButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={active}
      className="group flex w-full flex-col items-center gap-1 rounded-lg py-1.5 outline-none transition-colors focus-visible:bg-field"
    >
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-lg transition-colors",
          active
            ? "bg-active text-foreground"
            : "text-muted-foreground group-hover:bg-field group-hover:text-foreground",
        )}
      >
        {children}
      </span>
      <span
        className={cn(
          "text-[10.5px] leading-none font-medium tracking-tight",
          active
            ? "text-foreground"
            : "text-muted-foreground group-hover:text-foreground",
        )}
      >
        {label}
      </span>
    </button>
  );
}

function UtilityButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick?: () => void;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          className="flex size-8 items-center justify-center rounded-lg text-muted-foreground/70 outline-none transition-colors hover:bg-field hover:text-foreground focus-visible:bg-field focus-visible:text-foreground"
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

export function ActivityBar({
  sidebarOpen,
  view,
  live,
  onSelectView,
  onToggleLive,
  onDeploy,
  onOpenProjectSettings,
  onOpenSettings,
}: ActivityBarProps) {
  return (
    <aside
      aria-label="Activity bar"
      className="flex w-[76px] shrink-0 flex-col items-center gap-0.5 rounded-xl border border-editor-border bg-editor px-2 py-3 shadow-sm dark:shadow-none"
    >
      <ActivityButton
        label="Files"
        active={sidebarOpen && view === "explorer"}
        onClick={() => onSelectView("explorer")}
      >
        <Files className="size-[18px]" />
      </ActivityButton>

      <ActivityButton
        label="Search"
        active={sidebarOpen && view === "search"}
        onClick={() => onSelectView("search")}
      >
        <Search className="size-[18px]" />
      </ActivityButton>

      <ActivityButton
        label="Git"
        active={sidebarOpen && view === "source"}
        onClick={() => onSelectView("source")}
      >
        <GitBranch className="size-[18px]" />
      </ActivityButton>

      <ActivityButton label="Run" active={live} onClick={onToggleLive}>
        <span className="relative flex items-center justify-center">
          <Play className="size-[18px]" />
          {live ? (
            <span className="absolute -top-0.5 -right-1 size-1.5 rounded-full bg-emerald-500" />
          ) : null}
        </span>
      </ActivityButton>

      <ActivityButton label="Deploy" onClick={onDeploy}>
        <Upload className="size-[18px]" />
      </ActivityButton>

      <div className="mt-auto flex flex-col items-center gap-0.5 pt-2">
        <UtilityButton label="Project settings" onClick={onOpenProjectSettings}>
          <Settings className="size-[15px]" />
        </UtilityButton>
        <UtilityButton label="Editor settings" onClick={onOpenSettings}>
          <Settings2 className="size-[15px]" />
        </UtilityButton>
        <ThemeToggle />
      </div>
    </aside>
  );
}
