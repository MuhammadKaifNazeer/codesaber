"use client";

import { GitBranch, Globe2, Radio } from "lucide-react";

import { LANGUAGE_META, type FileLanguage } from "@/lib/types";
import { cn } from "@/lib/utils";
import type { CursorPosition } from "@/components/editor/code-editor";

interface StatusBarProps {
  live: boolean;
  language: FileLanguage | null;
  cursor: CursorPosition | null;
  tabSize: number;
  previewActive: boolean;
}

export function StatusBar({
  live,
  language,
  cursor,
  tabSize,
  previewActive,
}: StatusBarProps) {
  return (
    <div className="flex h-6 shrink-0 items-center justify-between gap-3 border-t border-white/10 bg-[#0c0c0f] px-3 text-[11px] text-zinc-400">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex items-center gap-1">
          <GitBranch className="size-3" />
          main
        </span>
        <span className="flex items-center gap-1.5">
          <span
            className={cn(
              "size-1.5 rounded-full",
              live
                ? "bg-emerald-400 shadow-[0_0_6px] shadow-emerald-400"
                : "bg-zinc-600",
            )}
          />
          {live ? "Live server" : "Live server off"}
        </span>
        {previewActive ? (
          <span className="hidden items-center gap-1 text-zinc-500 sm:flex">
            <Globe2 className="size-3" />
            Preview
          </span>
        ) : null}
      </div>

      <div className="flex shrink-0 items-center gap-3">
        {cursor ? (
          <span className="hidden sm:inline">
            Ln {cursor.line}, Col {cursor.column}
          </span>
        ) : null}
        <span className="hidden md:inline">Spaces: {tabSize}</span>
        <span className="hidden md:inline">UTF-8</span>
        <span className="flex items-center gap-1">
          <Radio className="size-3" />
          {language ? LANGUAGE_META[language].label : "Preview"}
        </span>
      </div>
    </div>
  );
}
