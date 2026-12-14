"use client";

import {
  ChevronDown,
  CircleX,
  GitBranch,
  TriangleAlert,
} from "lucide-react";

import { LANGUAGE_META, type FileLanguage } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { CursorPosition } from "@/components/editor/code-editor";

interface StatusBarProps {
  live: boolean;
  language: FileLanguage | null;
  cursor: CursorPosition | null;
  tabSize: number;
  previewVisible: boolean;
  onOpenSource: () => void;
}

export function StatusBar({
  live,
  language,
  cursor,
  tabSize,
  previewVisible,
  onOpenSource,
}: StatusBarProps) {
  const languageLabel = language
    ? LANGUAGE_META[language].label
    : previewVisible
      ? "Preview"
      : "Plain text";

  return (
    <div className="flex h-10 shrink-0 select-none items-center justify-between gap-3 px-4 text-[11.5px] text-muted-foreground">
      <div className="flex min-w-0 items-center gap-1">
        <button
          type="button"
          onClick={onOpenSource}
          className="flex h-6 items-center gap-1.5 rounded-md px-1.5 transition-colors hover:bg-field hover:text-foreground"
          title="Open source control"
        >
          <GitBranch className="size-3.5" />
          <span className="font-medium text-foreground/80">main</span>
          <ChevronDown className="size-3 opacity-60" />
        </button>

        <span
          className="flex h-6 items-center gap-1 px-1.5"
          title="No errors"
        >
          <CircleX className="size-3.5" />
          0
        </span>
        <span
          className="flex h-6 items-center gap-1 px-1.5"
          title="No warnings"
        >
          <TriangleAlert className="size-3.5" />
          0
        </span>
      </div>

      <div className="flex shrink-0 items-center gap-3">
        <span className="hidden font-mono text-[11px] sm:inline">
          Ln {cursor?.line ?? 1}, Col {cursor?.column ?? 1}
        </span>
        <span className="hidden md:inline">Spaces: {tabSize}</span>
        <span className="hidden md:inline">UTF-8</span>
        <span className="hidden lg:inline">LF</span>
        <span className="text-foreground/80">{languageLabel}</span>
        <span
          className={cn(
            "size-2 rounded-full",
            live
              ? "bg-emerald-500 shadow-[0_0_6px] shadow-emerald-500/60"
              : "bg-muted-foreground/40",
          )}
          title={live ? "Live preview running" : "Live preview stopped"}
        />
      </div>
    </div>
  );
}
