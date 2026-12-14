"use client";

import * as React from "react";
import { CornerDownLeft, Search } from "lucide-react";

import { cn } from "@/lib/utils";

export interface PaletteItem {
  id: string;
  label: string;
  group: string;
  hint?: string;
  keywords?: string;
  icon?: React.ReactNode;
  onSelect: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: PaletteItem[];
  placeholder?: string;
}

export function CommandPalette({
  open,
  onOpenChange,
  items,
  placeholder = "Search files and commands…",
}: CommandPaletteProps) {
  if (!open) return null;
  return (
    <PaletteDialog
      onOpenChange={onOpenChange}
      items={items}
      placeholder={placeholder}
    />
  );
}

function PaletteDialog({
  onOpenChange,
  items,
  placeholder,
}: {
  onOpenChange: (open: boolean) => void;
  items: PaletteItem[];
  placeholder: string;
}) {
  const [query, setQuery] = React.useState("");
  const [active, setActive] = React.useState(0);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const normalized = query.trim().toLowerCase();
  const filtered = React.useMemo(() => {
    if (!normalized) return items;
    return items.filter((item) =>
      `${item.label} ${item.group} ${item.keywords ?? ""}`
        .toLowerCase()
        .includes(normalized),
    );
  }, [items, normalized]);

  const selected = filtered[Math.min(active, Math.max(0, filtered.length - 1))];

  const choose = React.useCallback(
    (item: PaletteItem | undefined) => {
      if (!item) return;
      onOpenChange(false);
      item.onSelect();
    },
    [onOpenChange],
  );

  const scrollActiveIntoView = (index: number) => {
    const node = listRef.current?.querySelector<HTMLElement>(
      `[data-palette-index="${index}"]`,
    );
    node?.scrollIntoView({ block: "nearest" });
  };

  const move = (delta: number) => {
    if (filtered.length === 0) return;
    const next = Math.min(
      filtered.length - 1,
      Math.max(0, active + delta),
    );
    setActive(next);
    scrollActiveIntoView(next);
  };

  let flatIndex = -1;
  let lastGroup = "";

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Command palette"
      className="fixed inset-0 z-[120] flex items-start justify-center bg-black/25 px-4 pt-[13vh] backdrop-blur-[2px] dark:bg-black/60"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onOpenChange(false);
      }}
    >
      <div className="w-full max-w-[620px] overflow-hidden rounded-2xl border border-editor-border bg-editor shadow-2xl">
        <div className="flex h-12 items-center gap-2.5 border-b border-editor-border px-3.5">
          <Search className="size-4 shrink-0 text-muted-foreground" />
          <input
            ref={inputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setActive(0);
              listRef.current?.scrollTo({ top: 0 });
            }}
            onKeyDown={(event) => {
              if (event.key === "ArrowDown") {
                event.preventDefault();
                move(1);
              } else if (event.key === "ArrowUp") {
                event.preventDefault();
                move(-1);
              } else if (event.key === "Enter") {
                event.preventDefault();
                choose(selected);
              } else if (event.key === "Escape") {
                event.preventDefault();
                onOpenChange(false);
              }
            }}
            placeholder={placeholder}
            spellCheck={false}
            aria-label="Search files and commands"
            className="h-full min-w-0 flex-1 bg-transparent text-[13.5px] text-foreground outline-none placeholder:text-muted-foreground"
          />
          <kbd className="shrink-0 rounded-md border border-editor-border bg-field px-1.5 py-0.5 font-mono text-[10px] leading-none text-muted-foreground">
            esc
          </kbd>
        </div>

        <div
          ref={listRef}
          className="max-h-[52vh] overflow-y-auto p-2"
          role="listbox"
          aria-label="Commands"
        >
          {filtered.length === 0 ? (
            <div className="px-3 py-10 text-center text-[12.5px] text-muted-foreground">
              No files or commands match “{query}”.
            </div>
          ) : (
            filtered.map((item) => {
              flatIndex += 1;
              const index = flatIndex;
              const showGroup = item.group !== lastGroup;
              lastGroup = item.group;
              const isActive = index === active;

              return (
                <React.Fragment key={item.id}>
                  {showGroup ? (
                    <div className="px-2 pt-2 pb-1 text-[10px] font-semibold tracking-[0.14em] text-muted-foreground uppercase first:pt-0">
                      {item.group}
                    </div>
                  ) : null}
                  <button
                    type="button"
                    role="option"
                    aria-selected={isActive}
                    data-palette-index={index}
                    onMouseMove={() => setActive(index)}
                    onClick={() => choose(item)}
                    className={cn(
                      "flex h-9 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[12.5px] outline-none transition-colors",
                      isActive
                        ? "bg-active text-foreground"
                        : "text-foreground/85",
                    )}
                  >
                    <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground">
                      {item.icon}
                    </span>
                    <span className="truncate">{item.label}</span>
                    {item.hint ? (
                      <span className="ml-auto shrink-0 font-mono text-[10px] text-muted-foreground">
                        {item.hint}
                      </span>
                    ) : null}
                    {isActive ? (
                      <CornerDownLeft className="size-3 shrink-0 text-muted-foreground" />
                    ) : null}
                  </button>
                </React.Fragment>
              );
            })
          )}
        </div>

        <div className="flex h-9 items-center gap-4 border-t border-editor-border px-3.5 text-[10.5px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-editor-border bg-field px-1 font-mono text-[9px]">
              ↑
            </kbd>
            <kbd className="rounded border border-editor-border bg-field px-1 font-mono text-[9px]">
              ↓
            </kbd>
            Navigate
          </span>
          <span className="flex items-center gap-1">
            <kbd className="rounded border border-editor-border bg-field px-1 font-mono text-[9px]">
              ↵
            </kbd>
            Open
          </span>
          <span className="ml-auto">{filtered.length} results</span>
        </div>
      </div>
    </div>
  );
}
