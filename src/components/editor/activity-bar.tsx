"use client";

import Link from "next/link";
import {
  Download,
  Files,
  Home,
  MonitorPlay,
  Settings2,
  ShieldCheck,
} from "lucide-react";

import { LogoMark } from "@/components/logo";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ActivityBarProps {
  sidebarOpen: boolean;
  live: boolean;
  onToggleSidebar: () => void;
  onGoLive: () => void;
  onExport: () => void;
  onOpenSettings: () => void;
}

function ActivityButton({
  label,
  active,
  onClick,
  children,
  className,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          aria-pressed={active}
          className={cn(
            "relative flex size-12 items-center justify-center text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:text-foreground",
            active && "text-foreground",
            className,
          )}
        >
          {active ? (
            <span className="absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-r bg-primary" />
          ) : null}
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

export function ActivityBar({
  sidebarOpen,
  live,
  onToggleSidebar,
  onGoLive,
  onExport,
  onOpenSettings,
}: ActivityBarProps) {
  return (
    <div className="z-40 flex w-12 shrink-0 flex-col items-center border-r border-editor-border bg-chrome">
      <Link
        href="/dashboard"
        className="flex h-12 w-12 items-center justify-center"
        aria-label="Back to dashboard"
      >
        <LogoMark className="size-6 rounded-md" />
      </Link>

      <div className="mt-1 flex flex-col items-center">
        <ActivityButton
          label="Explorer"
          active={sidebarOpen}
          onClick={onToggleSidebar}
        >
          <Files className="size-[18px]" />
        </ActivityButton>
        <ActivityButton label="Live server" active={live} onClick={onGoLive}>
          <MonitorPlay
            className={cn("size-[18px]", live && "text-emerald-500")}
          />
        </ActivityButton>
        <ActivityButton label="Export project" onClick={onExport}>
          <Download className="size-[18px]" />
        </ActivityButton>
      </div>

      <div className="mt-auto flex flex-col items-center pb-1">
        <ActivityButton label="Editor settings" onClick={onOpenSettings}>
          <Settings2 className="size-[18px]" />
        </ActivityButton>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="flex size-12 items-center justify-center text-muted-foreground/60">
              <ShieldCheck className="size-[18px]" />
            </div>
          </TooltipTrigger>
          <TooltipContent side="right">
            Saved locally in your browser
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Link
              href="/dashboard"
              className="flex size-12 items-center justify-center text-muted-foreground transition-colors hover:text-foreground"
              aria-label="Back to dashboard"
            >
              <Home className="size-[18px]" />
            </Link>
          </TooltipTrigger>
          <TooltipContent side="right">Dashboard</TooltipContent>
        </Tooltip>
      </div>
    </div>
  );
}
