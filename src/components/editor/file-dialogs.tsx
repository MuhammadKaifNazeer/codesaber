"use client";

import * as React from "react";
import { FilePlus2 } from "lucide-react";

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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  detectLanguage,
  getExtension,
  isValidFileName,
  type ProjectFile,
} from "@/lib/types";
import { cn } from "@/lib/utils";

const EXTENSIONS = ["html", "css", "js", "ts"] as const;

export function validateFileName(
  name: string,
  files: ProjectFile[],
  excludeId?: string,
): string | null {
  const trimmed = name.trim();
  if (!trimmed) return "Give the file a name.";
  if (trimmed.length > 64) return "Keep the name under 64 characters.";
  if (!isValidFileName(trimmed)) {
    return "Use letters, numbers, dots, dashes, underscores or spaces.";
  }
  if (
    files.some(
      (file) =>
        file.id !== excludeId &&
        file.name.toLowerCase() === trimmed.toLowerCase(),
    )
  ) {
    return "A file with that name already exists.";
  }
  return null;
}

function starterContent(name: string, files: ProjectFile[]): string {
  const language = detectLanguage(name);
  const base = name.replace(/\.[^.]+$/, "");

  switch (language) {
    case "html": {
      const hasCss = files.some((file) => file.name === "styles.css");
      const hasJs = files.some((file) => file.name === "script.js");
      return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${base}</title>${hasCss ? '\n    <link rel="stylesheet" href="styles.css" />' : ""}
  </head>
  <body>

${hasJs ? '    <script src="script.js"></script>\n' : ""}  </body>
</html>
`;
    }
    case "css":
      return `/* ${name} */\n\n`;
    case "javascript":
      return `// ${name}\n\n`;
    case "typescript":
      return `// ${name}\n\n`;
    case "json":
      return `{\n  \n}\n`;
    default:
      return "";
  }
}

interface NewFileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  files: ProjectFile[];
  onCreate: (name: string, content: string) => void;
}

export function NewFileDialog({
  open,
  onOpenChange,
  files,
  onCreate,
}: NewFileDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>New file</DialogTitle>
          <DialogDescription>
            Add a file to this project. Pick an extension so the editor knows
            how to highlight it.
          </DialogDescription>
        </DialogHeader>

        <NewFileForm
          files={files}
          onCreate={onCreate}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

function NewFileForm({
  files,
  onCreate,
  onClose,
}: {
  files: ProjectFile[];
  onCreate: (name: string, content: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = React.useState("");
  const [error, setError] = React.useState<string | null>(null);

  function applyExtension(extension: string) {
    const trimmed = name.trim();
    const currentExtension = getExtension(trimmed);
    const base = currentExtension
      ? trimmed.slice(0, -(currentExtension.length + 1))
      : trimmed;
    setName(`${base || "file"}.${extension}`);
    setError(null);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateFileName(name, files);
    if (validation) {
      setError(validation);
      return;
    }
    const trimmed = name.trim();
    onCreate(trimmed, starterContent(trimmed, files));
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="new-file-name">File name</Label>
        <Input
          id="new-file-name"
          autoFocus
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
          placeholder="about.html"
          spellCheck={false}
          aria-invalid={Boolean(error)}
        />
        {error ? (
          <p className="text-xs text-destructive">{error}</p>
        ) : (
          <p className="text-xs text-muted-foreground">
            HTML, CSS, JS, TS, JSON, Markdown and SVG are supported.
          </p>
        )}
      </div>

      <div className="flex flex-wrap gap-1.5">
        {EXTENSIONS.map((extension) => (
          <button
            key={extension}
            type="button"
            onClick={() => applyExtension(extension)}
            className={cn(
              "rounded-md border px-2 py-1 font-mono text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:bg-primary/5 hover:text-foreground",
            )}
          >
            .{extension}
          </button>
        ))}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">
          <FilePlus2 />
          Create file
        </Button>
      </DialogFooter>
    </form>
  );
}

interface RenameFileDialogProps {
  file: ProjectFile | null;
  files: ProjectFile[];
  onOpenChange: (open: boolean) => void;
  onRename: (fileId: string, newName: string) => void;
}

export function RenameFileDialog({
  file,
  files,
  onOpenChange,
  onRename,
}: RenameFileDialogProps) {
  return (
    <Dialog open={Boolean(file)} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Rename file</DialogTitle>
          <DialogDescription>
            References to this file inside your HTML are updated automatically.
          </DialogDescription>
        </DialogHeader>

        {file ? (
          <RenameFileForm
            key={file.id}
            file={file}
            files={files}
            onRename={onRename}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function RenameFileForm({
  file,
  files,
  onRename,
  onClose,
}: {
  file: ProjectFile;
  files: ProjectFile[];
  onRename: (fileId: string, newName: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = React.useState(file.name);
  const [error, setError] = React.useState<string | null>(null);

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const validation = validateFileName(name, files, file.id);
    if (validation) {
      setError(validation);
      return;
    }
    onRename(file.id, name.trim());
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="rename-file-name">File name</Label>
        <Input
          id="rename-file-name"
          autoFocus
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
          spellCheck={false}
          aria-invalid={Boolean(error)}
        />
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
      </div>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={!name.trim()}>
          Rename file
        </Button>
      </DialogFooter>
    </form>
  );
}

interface DeleteFileDialogProps {
  file: ProjectFile | null;
  onOpenChange: (open: boolean) => void;
  onDelete: (fileId: string) => void;
}

export function DeleteFileDialog({
  file,
  onOpenChange,
  onDelete,
}: DeleteFileDialogProps) {
  return (
    <AlertDialog open={Boolean(file)} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete {file?.name}?</AlertDialogTitle>
          <AlertDialogDescription>
            This removes the file from the project immediately. You can still
            undo by exporting or duplicating the project beforehand.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              if (file) onDelete(file.id);
            }}
            className="bg-destructive text-white hover:bg-destructive/90"
          >
            Delete file
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
