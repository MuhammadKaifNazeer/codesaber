"use client";

import * as React from "react";
import {
  AppWindow,
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ExternalLink,
  Lock,
  Monitor,
  RotateCw,
  Smartphone,
  Tablet,
  X,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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
  publishedSlug: string | null;
  onRefresh: () => void;
  onClose: () => void;
  onOpenExternal: () => void;
}

export function LivePreview({
  html,
  live,
  nonce,
  projectId,
  projectName,
  publishedSlug,
  onRefresh,
  onClose,
  onOpenExternal,
}: LivePreviewProps) {
  const [device, setDevice] = React.useState<PreviewDevice>("desktop");
  const [origin] = React.useState(() =>
    typeof window === "undefined" ? "" : window.location.origin,
  );

  const activeDevice = DEVICES.find((entry) => entry.id === device)!;
  const url = publishedSlug
    ? `${origin}/${publishedSlug}`
    : `${origin}/preview/${projectId.slice(0, 6)}`;

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex h-11 shrink-0 items-center gap-2 border-b border-editor-border px-3">
        <AppWindow className="size-4 shrink-0 text-muted-foreground" />
        <span className="text-[13px] font-medium tracking-tight">Preview</span>
        {!live ? (
          <span className="rounded border border-editor-border bg-field px-1.5 py-0.5 text-[9.5px] font-medium tracking-wide text-muted-foreground uppercase">
            Paused
          </span>
        ) : null}

        <div className="ml-auto flex items-center gap-0.5">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                aria-label={`Preview device: ${activeDevice.label}`}
                className="flex h-7 items-center gap-1 rounded-md px-1.5 text-muted-foreground outline-none transition-colors hover:bg-field hover:text-foreground focus-visible:bg-field focus-visible:text-foreground"
              >
                <Monitor className="size-3.5" />
                <ChevronDown className="size-3 opacity-60" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44">
              {DEVICES.map((entry) => {
                return (
                  <DropdownMenuItem
                    key={entry.id}
                    onSelect={() => setDevice(entry.id)}
                  >
                    <span className="flex w-3.5 justify-center">
                      {device === entry.id ? (
                        <Check className="size-3.5" />
                      ) : null}
                    </span>
                    {entry.label}
                  </DropdownMenuItem>
                );
              })}
            </DropdownMenuContent>
          </DropdownMenu>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onOpenExternal}
                aria-label="Open preview in a new tab"
                className="flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-field hover:text-foreground focus-visible:bg-field focus-visible:text-foreground"
              >
                <ExternalLink className="size-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Open in a new tab</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close preview panel"
                className="flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-field hover:text-foreground focus-visible:bg-field focus-visible:text-foreground"
              >
                <X className="size-3.5" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Close preview</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <div className="flex h-11 shrink-0 items-center gap-1 border-b border-editor-border px-2.5">
        <button
          type="button"
          disabled
          aria-label="Back"
          title="Preview history is unavailable"
          className="flex size-7 items-center justify-center rounded-md text-muted-foreground/40"
        >
          <ArrowLeft className="size-3.5" />
        </button>
        <button
          type="button"
          disabled
          aria-label="Forward"
          title="Preview history is unavailable"
          className="flex size-7 items-center justify-center rounded-md text-muted-foreground/40"
        >
          <ArrowRight className="size-3.5" />
        </button>

        <div className="flex h-8 min-w-0 flex-1 items-center gap-1.5 rounded-lg border border-editor-border bg-field px-2.5">
          <Lock className="size-3 shrink-0 text-muted-foreground" />
          <span className="truncate font-mono text-[11px] text-muted-foreground">
            {url || `preview/${projectId.slice(0, 6)}`}
          </span>
        </div>

        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              onClick={onRefresh}
              aria-label="Refresh preview"
              className="flex size-7 items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-field hover:text-foreground focus-visible:bg-field focus-visible:text-foreground"
            >
              <RotateCw className="size-3.5" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="bottom">Refresh preview</TooltipContent>
        </Tooltip>
      </div>

      <div
        className={cn(
          "flex min-h-0 flex-1 justify-center overflow-auto rounded-b-xl",
          device === "desktop" ? "bg-white" : "bg-field/60 p-4",
        )}
      >
        <div
          className={cn(
            "h-full shrink-0 overflow-hidden bg-white",
            device === "desktop"
              ? "w-full"
              : "max-w-full rounded-lg border border-editor-border shadow-2xl",
          )}
          style={{ width: activeDevice.width, maxWidth: "100%" }}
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
