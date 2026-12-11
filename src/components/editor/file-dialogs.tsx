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
import { FileIcon } from "@/components/editor/file-icon";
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
  FILE_TYPES,
  isValidFileName,
  stripKnownExtension,
  type FileLanguage,
  type ProjectFile,
} from "@/lib/types";
import { cn } from "@/lib/utils";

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

function starterContent(
  fileName: string,
  language: FileLanguage,
  files: ProjectFile[],
): string {
  const base = stripKnownExtension(fileName) || fileName;

  switch (language) {
    case "html": {
      const hasCss = files.some(
        (file) => file.name.toLowerCase() === "styles.css",
      );
      const hasJs = files.some(
        (file) => file.name.toLowerCase() === "script.js",
      );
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
      return `/* ${fileName} */\n\n`;
    case "javascript":
      return `// ${fileName}\n\n`;
    case "typescript":
      return `// ${fileName}\n\n`;
    case "json":
      return `{\n  "name": "${base}"\n}\n`;
    case "markdown":
      return `# ${base}\n\n`;
    case "svg":
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">\n  <circle cx="12" cy="12" r="9" />\n</svg>\n`;
    case "text":
      return `${base}\n\n`;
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
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>New file</DialogTitle>
          <DialogDescription>
            Enter a file name and choose its type. Both fields are required —
            the extension is added from the type.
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
  const [language, setLanguage] = React.useState<FileLanguage | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const base = stripKnownExtension(name);
  const selectedType = FILE_TYPES.find((type) => type.language === language);
  const finalName =
    base && selectedType ? `${base}.${selectedType.extension}` : null;

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!name.trim()) {
      setError("Enter a file name.");
      return;
    }
    if (!selectedType) {
      setError("Choose a file type.");
      return;
    }
    if (!base) {
      setError("Enter a file name before the extension.");
      return;
    }

    const fileName = `${base}.${selectedType.extension}`;
    const validation = validateFileName(fileName, files);
    if (validation) {
      setError(validation);
      return;
    }

    onCreate(
      fileName,
      starterContent(fileName, selectedType.language, files),
    );
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="new-file-name" className="flex items-center gap-1">
          File name
          <span className="text-destructive" aria-hidden="true">
            *
          </span>
        </Label>
        <Input
          id="new-file-name"
          autoFocus
          required
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            setError(null);
          }}
          placeholder="about"
          spellCheck={false}
          autoComplete="off"
          aria-required="true"
          aria-invalid={Boolean(error)}
        />
        <p className="text-xs text-muted-foreground">
          {finalName ? (
            <>
              Will be created as{" "}
              <span className="font-mono text-foreground">{finalName}</span>
            </>
          ) : (
            "Use letters, numbers, dots, dashes or underscores."
          )}
        </p>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <Label className="flex items-center gap-1">
            File type
            <span className="text-destructive" aria-hidden="true">
              *
            </span>
          </Label>
          <span className="text-[11px] text-muted-foreground">
            {FILE_TYPES.length} supported types
          </span>
        </div>

        <div
          role="radiogroup"
          aria-label="File type"
          aria-required="true"
          className="grid grid-cols-2 gap-2"
        >
          {FILE_TYPES.map((type) => {
            const selected = language === type.language;
            return (
              <button
                key={type.language}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => {
                  setLanguage(type.language);
                  setError(null);
                }}
                className={cn(
                  "flex items-start gap-2.5 rounded-lg border p-2.5 text-left outline-none transition-all focus-visible:ring-3 focus-visible:ring-ring/50",
                  selected
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:border-foreground/25 hover:bg-muted/50",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md",
                    selected
                      ? "bg-primary text-primary-foreground [&_span]:text-primary-foreground"
                      : "bg-muted",
                  )}
                >
                  <FileIcon
                    language={type.language}
                    className="w-auto text-[10px]"
                  />
                </span>
                <span className="min-w-0">
                  <span className="flex items-baseline gap-1.5">
                    <span className="text-xs font-medium">{type.label}</span>
                    <span className="font-mono text-[10px] text-muted-foreground">
                      .{type.extension}
                    </span>
                  </span>
                  <span className="mt-0.5 block text-[11px] leading-snug text-muted-foreground">
                    {type.description}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div aria-live="polite" className="min-h-4">
        {error ? <p className="text-xs text-destructive">{error}</p> : null}
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">
          <FilePlus2 />
          {finalName ? `Create ${finalName}` : "Create file"}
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
