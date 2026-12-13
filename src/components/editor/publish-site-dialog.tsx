"use client";

import * as React from "react";
import { Check, Globe2, Loader2, X } from "lucide-react";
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
import { normalizeSlug, slugifyProjectName, validateSlug } from "@/lib/slug";
import { cn } from "@/lib/utils";
import type { Project } from "@/lib/types";

interface PublishSiteDialogProps {
  project: Project;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type Availability = "idle" | "checking" | "available" | "taken" | "invalid";

export function PublishSiteDialog({
  project,
  open,
  onOpenChange,
}: PublishSiteDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <PublishSiteForm project={project} onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

function PublishSiteForm({
  project,
  onClose,
}: {
  project: Project;
  onClose: () => void;
}) {
  const { publishProject } = useProjects();
  const [origin, setOrigin] = React.useState("");
  const [slug, setSlug] = React.useState(
    project.publishedSlug ?? slugifyProjectName(project.name),
  );
  const [availability, setAvailability] =
    React.useState<Availability>("idle");
  const [message, setMessage] = React.useState<string | null>(null);
  const [publishing, setPublishing] = React.useState(false);

  const normalized = normalizeSlug(slug);
  const validationError = validateSlug(normalized);

  React.useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- origin is only available in the browser
    setOrigin(window.location.origin);
  }, []);

  React.useEffect(() => {
    if (validationError) return;

    const controller = new AbortController();
    let cancelled = false;

    const timer = window.setTimeout(async () => {
      setAvailability("checking");
      setMessage(null);
      try {
        const response = await fetch(
          `/api/publish/check?slug=${encodeURIComponent(normalized)}`,
          { signal: controller.signal },
        );
        const data = (await response.json()) as {
          available?: boolean;
          reason?: string | null;
        };
        if (cancelled) return;
        if (data.available) {
          setAvailability("available");
        } else {
          setAvailability("taken");
          setMessage(data.reason ?? "That URL is already taken.");
        }
      } catch {
        if (!cancelled) setAvailability("idle");
      }
    }, 350);

    return () => {
      cancelled = true;
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [normalized, validationError]);

  const visibleAvailability: Availability = validationError
    ? "invalid"
    : availability;
  const visibleMessage = validationError ?? message;

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (validationError || visibleAvailability !== "available") return;

    setPublishing(true);
    const result = await publishProject(project.id, normalized);
    setPublishing(false);

    if (!result) return;

    const url = `${origin}${result.url}`;
    toast.success("Your site is live", {
      description: url,
      action: {
        label: "Open site",
        onClick: () => window.open(result.url, "_blank", "noopener,noreferrer"),
      },
    });
    onClose();
  }

  return (
    <form onSubmit={handleSubmit}>
      <DialogHeader>
        <DialogTitle className="flex items-center gap-2">
          <span className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Globe2 className="size-4" />
          </span>
          Publish your project
        </DialogTitle>
        <DialogDescription>
          Pick a unique URL. Your site is served as a clean page — no editor
          chrome, no watermark.
        </DialogDescription>
      </DialogHeader>

      <div className="space-y-2 py-5">
        <Label htmlFor="publish-slug">Site URL</Label>
        <div
          className={cn(
            "flex items-stretch overflow-hidden rounded-lg border bg-background transition-colors focus-within:border-ring",
            visibleAvailability === "taken" && "border-destructive/60",
            visibleAvailability === "available" && "border-emerald-500/50",
          )}
        >
          <span className="flex shrink-0 items-center whitespace-nowrap border-r bg-muted/50 px-2.5 font-mono text-[11px] text-muted-foreground">
            {origin || "https://codesaber.app"}/
          </span>
          <Input
            id="publish-slug"
            value={slug}
            autoFocus
            spellCheck={false}
            maxLength={40}
            onChange={(event) => {
              setSlug(event.target.value);
              setAvailability("idle");
              setMessage(null);
            }}
            placeholder="my-portfolio"
            className="h-9 min-w-0 flex-1 rounded-none border-0 font-mono text-sm focus-visible:ring-0"
          />
        </div>

        <div className="min-h-5 text-xs">
          {visibleAvailability === "checking" ? (
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Loader2 className="size-3 animate-spin" />
              Checking availability…
            </span>
          ) : visibleAvailability === "available" ? (
            <span className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400">
              <Check className="size-3" />
              This URL is available.
            </span>
          ) : visibleAvailability === "taken" ||
            visibleAvailability === "invalid" ? (
            <span className="flex items-center gap-1.5 text-destructive">
              <X className="size-3" />
              {visibleMessage}
            </span>
          ) : (
            <span className="text-muted-foreground">
              Use lowercase letters, numbers and hyphens (3–40 characters).
            </span>
          )}
        </div>
      </div>

      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={
            publishing ||
            Boolean(validationError) ||
            visibleAvailability !== "available"
          }
        >
          {publishing ? <Loader2 className="animate-spin" /> : <Globe2 />}
          {publishing ? "Publishing…" : "Publish site"}
        </Button>
      </DialogFooter>
    </form>
  );
}
