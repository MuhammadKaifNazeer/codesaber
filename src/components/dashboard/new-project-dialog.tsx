"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  FileCode2,
  Globe2,
  ListChecks,
  Loader2,
  Lock,
  PanelsTopLeft,
} from "lucide-react";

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
import { PROJECT_TEMPLATES } from "@/lib/templates";
import type { ProjectTemplateId, ProjectVisibility } from "@/lib/types";
import { cn } from "@/lib/utils";

const TEMPLATE_ICONS: Record<ProjectTemplateId, React.ElementType> = {
  blank: FileCode2,
  landing: PanelsTopLeft,
  todo: ListChecks,
};

interface NewProjectDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NewProjectDialog({
  open,
  onOpenChange,
}: NewProjectDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Create a new project</DialogTitle>
          <DialogDescription>
            Pick a name and a starting point. Your project is saved to your
            CodeSaber account.
          </DialogDescription>
        </DialogHeader>

        <NewProjectForm onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}

/**
 * Lives inside DialogContent so it unmounts when the dialog closes, which
 * resets the form without an effect.
 */
function NewProjectForm({ onClose }: { onClose: () => void }) {
  const { createProject } = useProjects();
  const router = useRouter();
  const [name, setName] = React.useState("");
  const [template, setTemplate] = React.useState<ProjectTemplateId>("blank");
  const [visibility, setVisibility] =
    React.useState<ProjectVisibility>("private");
  const [submitting, setSubmitting] = React.useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting) return;
    setSubmitting(true);
    try {
      const project = await createProject(
        name.trim() || "Untitled project",
        template,
        visibility,
      );
      onClose();
      toast.success("Project created", {
        description: `“${project.name}” is ready to edit.`,
      });
      router.push(`/project/${project.id}`);
    } catch {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-2">
        <Label htmlFor="project-name">Project name</Label>
        <Input
          id="project-name"
          autoFocus
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="e.g. Portfolio redesign"
          maxLength={80}
        />
      </div>

      <div className="space-y-3">
        <Label>Start from a template</Label>
        <div className="grid gap-3 sm:grid-cols-3">
          {PROJECT_TEMPLATES.map((entry) => {
            const Icon = TEMPLATE_ICONS[entry.id];
            const selected = template === entry.id;
            return (
              <button
                key={entry.id}
                type="button"
                onClick={() => setTemplate(entry.id)}
                aria-pressed={selected}
                className={cn(
                  "flex flex-col items-start gap-2 rounded-xl border p-3.5 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  selected
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:border-foreground/25 hover:bg-muted/50",
                )}
              >
                <span
                  className={cn(
                    "flex size-8 items-center justify-center rounded-lg",
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span className="text-sm font-medium">{entry.name}</span>
                <span className="text-xs leading-relaxed text-muted-foreground">
                  {entry.description}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <Label>Project visibility</Label>
          <span className="text-xs text-muted-foreground">
            You can change this later in project settings.
          </span>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {(
            [
              {
                value: "private",
                title: "Private",
                description: "Only you can open and edit this project.",
                icon: Lock,
              },
              {
                value: "public",
                title: "Public",
                description:
                  "List it in the community and let anyone preview or fork it.",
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
                onClick={() => setVisibility(option.value)}
                aria-pressed={selected}
                className={cn(
                  "flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  selected
                    ? "border-primary bg-primary/5 ring-1 ring-primary"
                    : "border-border hover:border-foreground/25 hover:bg-muted/50",
                )}
              >
                <span
                  className={cn(
                    "mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg",
                    selected
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground",
                  )}
                >
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0">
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
      </div>

      <DialogFooter>
        <Button
          type="button"
          variant="outline"
          onClick={onClose}
          disabled={submitting}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={submitting}>
          {submitting ? (
            <>
              <Loader2 className="animate-spin" />
              Creating…
            </>
          ) : (
            <>
              <FileCode2 />
              Create project
            </>
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}
