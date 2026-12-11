"use client";

import * as React from "react";
import { Minus, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import type { EditorSettings } from "@/hooks/use-editor-settings";

interface EditorSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  settings: EditorSettings;
  onUpdate: (patch: Partial<EditorSettings>) => void;
}

function ToggleGroup<T extends string | number>({
  options,
  value,
  onChange,
}: {
  options: Array<{ label: string; value: T }>;
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div className="flex items-center rounded-lg border p-0.5">
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          className={cn(
            "rounded-md px-2.5 py-1 text-xs text-muted-foreground transition-colors hover:text-foreground",
            value === option.value &&
              "bg-accent font-medium text-foreground shadow-sm",
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function EditorSettingsDialog({
  open,
  onOpenChange,
  settings,
  onUpdate,
}: EditorSettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Editor settings</DialogTitle>
          <DialogDescription>
            Preferences are saved locally and applied to every project.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Font size</p>
              <p className="text-xs text-muted-foreground">
                Size of the code in the editor.
              </p>
            </div>
            <div className="flex items-center gap-0.5 rounded-lg border p-0.5">
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => onUpdate({ fontSize: settings.fontSize - 1 })}
                disabled={settings.fontSize <= 11}
                aria-label="Decrease font size"
              >
                <Minus />
              </Button>
              <span className="w-10 text-center font-mono text-xs">
                {settings.fontSize}px
              </span>
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => onUpdate({ fontSize: settings.fontSize + 1 })}
                disabled={settings.fontSize >= 24}
                aria-label="Increase font size"
              >
                <Plus />
              </Button>
            </div>
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Tab size</p>
              <p className="text-xs text-muted-foreground">
                Number of spaces per indentation level.
              </p>
            </div>
            <ToggleGroup
              options={[
                { label: "2", value: 2 },
                { label: "4", value: 4 },
              ]}
              value={settings.tabSize}
              onChange={(value) => onUpdate({ tabSize: value })}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Word wrap</p>
              <p className="text-xs text-muted-foreground">
                Wrap long lines instead of scrolling.
              </p>
            </div>
            <ToggleGroup
              options={[
                { label: "Off", value: "off" },
                { label: "On", value: "on" },
              ]}
              value={settings.wordWrap ? "on" : "off"}
              onChange={(value) => onUpdate({ wordWrap: value === "on" })}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium">Minimap</p>
              <p className="text-xs text-muted-foreground">
                Show the code overview on the right edge.
              </p>
            </div>
            <ToggleGroup
              options={[
                { label: "Off", value: "off" },
                { label: "On", value: "on" },
              ]}
              value={settings.minimap ? "on" : "off"}
              onChange={(value) => onUpdate({ minimap: value === "on" })}
            />
          </div>
        </div>

        <DialogFooter className="sm:justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              onUpdate({
                fontSize: 14,
                tabSize: 2,
                wordWrap: false,
                minimap: true,
              })
            }
          >
            Reset to defaults
          </Button>
          <Button size="sm" onClick={() => onOpenChange(false)}>
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
