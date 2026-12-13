"use client";

import * as React from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Globe2,
  Loader2,
  Lock,
  Save,
} from "lucide-react";
import { toast } from "sonner";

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
import { useProjects } from "@/hooks/use-projects";
import { normalizeSlug, validateSlug } from "@/lib/slug";
import { cn } from "@/lib/utils";
import type { Project, ProjectVisibility } from "@/lib/types";

interface ProjectSettingsDialogProps {
  project: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function ProjectSettingsDialog({
  project,
  open,
  onOpenChange,
}: ProjectSettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        {open ? (
          <ProjectSettingsForm
            project={project}
            onClose={() => onOpenChange(false)}
          />
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

function ProjectSettingsForm({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const { updateProject, setVisibility, changePublishedSlug } = useProjects();
  const [name, setName] = React.useState(project.name);
  const [description, setDescription] = React.useState(project.description);
  const [visibility, setLocalVisibility] =
    React.useState<ProjectVisibility>(project.visibility);
  const [origin, setOrigin] = React.useState("");
  const [slug, setSlug] = React.useState(project.publishedSlug ?? "");
  const [saving, setSaving] = React.useState(false);
  const [savingSlug, setSavingSlug] = React.useState(false);
  const [slugError, setSlugError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  const publishedSlug = project.publishedSlug;

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- origin is only available in the browser
    setOrigin(window.location.origin);
  }, []);

  async function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    setSaving(true);

    if (visibility !== project.visibility) {
      const updated = await setVisibility(project.id, visibility);
      if (!updated) {
        setSaving(false);
        return;
      }
    }

    const nextName = name.trim();
    if (
      nextName &&
      (nextName !== project.name || description !== project.description)
    ) {
      updateProject(project.id, {
        name: nextName,
        description,
      });
    }

    setSaving(false);
    toast.success("Project settings saved");
    onClose();
  }

  async function saveSlug() {
    if (!publishedSlug || savingSlug) return;

    const normalized = normalizeSlug(slug);
    const validationError = validateSlug(normalized);
    if (validationError) {
      setSlugError(validationError);
      return;
    }

    setSavingSlug(true);
    setSlugError(null);
    const result = await changePublishedSlug(project.id, normalized);
    setSavingSlug(false);

    if (!result.ok) {
      setSlugError(result.error ?? "Could not change the published URL");
      return;
    }

    toast.success("Published URL updated");
  }

  async function copyLink() {
    if (!publishedSlug) return;
    try {
      await navigator.clipboard.writeText(`${origin}/${publishedSlug}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
      toast.success("Link copied");
    } catch {
      toast.error("Could not copy the link");
    }
  }

  async function handleUnpublish() {
    const updated = await setVisibility(project.id, "private");
    if (updated) {
      setLocalVisibility("private");
      setSlug("");
      toast.success("Published site removed");
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-5">
      <DialogHeader>
        <DialogTitle>Project settings</DialogTitle>
        <DialogDescription>
          Control who can see this project and manage its published URL.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="settings-name">Project name</Label>
          <Input
            id="settings-name"
            value={name}
            maxLength={80}
            onChange={(event) => setName(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="settings-description">Description</Label>
          <Input
            id="settings-description"
            value={description}
            maxLength={160}
            placeholder="What are you building?"
            onChange={(event) => setDescription(event.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label>Visibility</Label>
          <div className="grid gap-2 sm:grid-cols-2">
            {(
              [
                {
                  value: "private",
                  title: "Private",
                  description: "Only you can open this project.",
                  icon: Lock,
                },
                {
                  value: "public",
                  title: "Public",
                  description: "Show it in the community and allow forks.",
                  icon: Globe2,
                },
              ] as const
            ).map((option) => {
              const selected = visibility === option.value;
              const Icon = option.icon;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setLocalVisibility(option.value)}
                  aria-pressed={selected}
                  className={cn(
                    "flex items-start gap-2.5 rounded-lg border p-3 text-left transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    selected
                      ? "border-primary bg-primary/5"
                      : "border-border hover:bg-muted/50",
                  )}
                >
                  <Icon
                    className={cn(
                      "mt-0.5 size-4 shrink-0",
                      selected ? "text-primary" : "text-muted-foreground",
                    )}
                  />
                  <span>
                    <span className="block text-sm font-medium">
                      {option.title}
                    </span>
                    <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                      {option.description}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
          {visibility === "private" && publishedSlug ? (
            <p className="text-xs text-amber-600 dark:text-amber-400">
              Saving as private also takes the published site offline.
            </p>
          ) : null}
        </div>

        <div className="rounded-lg border bg-muted/30 p-3.5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="flex items-center gap-1.5 text-sm font-medium">
                <Globe2 className="size-3.5 text-primary" />
                Published site
              </p>
              <p className="mt-0.5 truncate text-xs text-muted-foreground">
                {publishedSlug
                  ? `${origin}/${publishedSlug}`
                  : "Not published yet. Publish from the editor top bar."}
              </p>
            </div>
            {publishedSlug ? (
              <div className="flex shrink-0 items-center gap-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  onClick={copyLink}
                  aria-label="Copy published link"
                >
                  {copied ? (
                    <Check className="text-emerald-500" />
                  ) : (
                    <Copy />
                  )}
                </Button>
                <Button asChild variant="ghost" size="icon-sm">
                  <a
                    href={`/${publishedSlug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Open published site"
                  >
                    <ExternalLink />
                  </a>
                </Button>
              </div>
            ) : null}
          </div>

          {publishedSlug ? (
            <div className="mt-3 space-y-2">
              <Label htmlFor="settings-slug" className="text-xs">
                Change the URL
              </Label>
              <div className="flex items-stretch overflow-hidden rounded-lg border bg-background focus-within:border-ring">
                <span className="flex shrink-0 items-center whitespace-nowrap border-r bg-muted/50 px-2.5 font-mono text-[11px] text-muted-foreground">
                  {origin || "https://codesaber.app"}/
                </span>
                <Input
                  id="settings-slug"
                  value={slug}
                  spellCheck={false}
                  maxLength={40}
                  onChange={(event) => {
                    setSlug(event.target.value);
                    setSlugError(null);
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void saveSlug();
                    }
                  }}
                  className="h-8 min-w-0 flex-1 rounded-none border-0 font-mono text-xs focus-visible:ring-0"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="rounded-none"
                  disabled={savingSlug || slug === publishedSlug}
                  onClick={() => void saveSlug()}
                >
                  {savingSlug ? (
                    <Loader2 className="animate-spin" />
                  ) : (
                    <Save />
                  )}
                  Save
                </Button>
              </div>
              {slugError ? (
                <p className="text-xs text-destructive">{slugError}</p>
              ) : null}
              <button
                type="button"
                onClick={handleUnpublish}
                className="text-xs text-destructive underline-offset-4 hover:underline"
              >
                Unpublish site
              </button>
            </div>
          ) : null}
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? <Loader2 className="animate-spin" /> : <Save />}
          {saving ? "Saving…" : "Save settings"}
        </Button>
      </DialogFooter>
    </form>
  );
}
