"use client";

import * as React from "react";
import {
  CircleSlash2,
  ExternalLink,
  Lock,
  Monitor,
  Radio,
  RotateCw,
  Smartphone,
  Tablet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type PreviewDevice = "desktop" | "tablet" | "mobile";

const DEVICES: Array<{
  id: PreviewDevice;
  label: string;
  icon: React.ElementType;
  width: string;
}> = [
  { id: "desktop", label: "Desktop", icon: Monitor, width: "100%" },
  { id: "tablet", label: "Tablet · 820px", icon: Tablet, width: "820px" },
  { id: "mobile", label: "Mobile · 390px", icon: Smartphone, width: "390px" },
];

interface LivePreviewProps {
  html: string;
  live: boolean;
  nonce: number;
  projectId: string;
  projectName: string;
  onRefresh: () => void;
  onToggleLive: () => void;
  onOpenExternal: () => void;
}

export function LivePreview({
  html,
  live,
  nonce,
  projectId,
  projectName,
  onRefresh,
  onToggleLive,
  onOpenExternal,
}: LivePreviewProps) {
  const [device, setDevice] = React.useState<PreviewDevice>("desktop");
  const activeDevice = DEVICES.find((entry) => entry.id === device)!;

  return (
    <div className="flex h-full min-h-0 flex-col bg-editor">
      <div className="flex h-9 shrink-0 items-center gap-1 border-b border-editor-border bg-tabbar px-1.5">
        <div className="flex items-center rounded-md border border-editor-border bg-background p-0.5">
          {DEVICES.map((entry) => {
            const Icon = entry.icon;
            const active = device === entry.id;
            return (
              <Tooltip key={entry.id}>
                <TooltipTrigger asChild>
                  <button
                    type="button"
                    onClick={() => setDevice(entry.id)}
                    aria-label={entry.label}
                    aria-pressed={active}
                    className={cn(
                      "flex size-6 items-center justify-center rounded text-muted-foreground transition-colors hover:text-foreground",
                      active && "bg-accent text-foreground",
                    )}
                  >
                    <Icon className="size-3.5" />
                  </button>
                </TooltipTrigger>
                <TooltipContent side="bottom">{entry.label}</TooltipContent>
              </Tooltip>
            );
          })}
        </div>

        <div className="flex min-w-0 flex-1 items-center justify-center gap-1.5 px-2">
          <div className="flex h-6 w-full max-w-[420px] min-w-0 items-center gap-1.5 rounded-md border border-editor-border bg-background px-2 font-mono text-[10.5px] text-muted-foreground">
            <Lock className="size-3 shrink-0 text-emerald-500" />
            <span className="truncate">
              localhost:3000/preview/{projectId.slice(0, 8)}
            </span>
            <span
              className={cn(
                "ml-auto size-1.5 shrink-0 rounded-full",
                live
                  ? "animate-pulse bg-emerald-500"
                  : "bg-red-500",
              )}
            />
          </div>

          {!live ? (
            <span
              role="status"
              className="flex h-6 shrink-0 items-center gap-1 rounded-md border border-red-500/40 bg-red-500/10 px-1.5 text-[10px] font-medium whitespace-nowrap text-red-600 dark:text-red-400"
            >
              <CircleSlash2 className="size-3" />
              Server stopped
            </span>
          ) : null}
        </div>

        <div className="flex items-center gap-0.5">
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                className={cn(
                  "text-muted-foreground",
                  live && "text-emerald-500",
                )}
                onClick={onToggleLive}
                aria-label={live ? "Stop live server" : "Start live server"}
              >
                <Radio className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">
              {live ? "Stop live server" : "Start live server"}
            </TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground"
                onClick={onRefresh}
                aria-label="Refresh preview"
              >
                <RotateCw className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Refresh preview</TooltipContent>
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-xs"
                className="text-muted-foreground"
                onClick={onOpenExternal}
                aria-label="Open preview in a new tab"
              >
                <ExternalLink className="size-3.5" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Open in new tab</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div
        className={cn(
          "flex min-h-0 flex-1 justify-center overflow-auto",
          device === "desktop" ? "bg-editor" : "bg-muted/40 p-4",
        )}
      >
        <div
          className={cn(
            "h-full shrink-0 overflow-hidden bg-white",
            device === "desktop"
              ? "w-full"
              : "max-w-full rounded-lg border border-editor-border shadow-2xl",
          )}
          style={{
            width: activeDevice.width,
            maxWidth: "100%",
          }}
        >
          <iframe
            key={nonce}
            srcDoc={html}
            title={`${projectName} live preview`}
            className="h-full w-full border-0 bg-white"
            sandbox="allow-scripts allow-same-origin allow-forms allow-modals allow-popups allow-downloads allow-pointer-lock"
          />
        </div>
      </div>
    </div>
  );
}
