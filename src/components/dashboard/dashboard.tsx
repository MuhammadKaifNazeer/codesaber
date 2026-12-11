"use client";

import * as React from "react";
import {
  ArrowRight,
  FolderCode,
  MonitorPlay,
  Plus,
  Search,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

import { Logo } from "@/components/logo";
import { NewProjectDialog } from "@/components/dashboard/new-project-dialog";
import { ProjectCard } from "@/components/dashboard/project-card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useProjects } from "@/hooks/use-projects";
import { useRouter } from "next/navigation";

export function Dashboard() {
  const { projects, loaded } = useProjects();
  const router = useRouter();
  const [query, setQuery] = React.useState("");
  const [newProjectOpen, setNewProjectOpen] = React.useState(false);

  const sortedProjects = React.useMemo(
    () => [...projects].sort((a, b) => b.updatedAt - a.updatedAt),
    [projects],
  );

  const filteredProjects = React.useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return sortedProjects;
    return sortedProjects.filter((project) =>
      project.name.toLowerCase().includes(normalized),
    );
  }, [sortedProjects, query]);

  const totalFiles = projects.reduce(
    (total, project) => total + project.files.length,
    0,
  );

  const lastProject = sortedProjects[0];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5">
          <Logo />
          <div className="flex items-center gap-1.5">
            <ThemeToggle />
            <Button
              size="sm"
              className="ml-1"
              onClick={() => setNewProjectOpen(true)}
            >
              <Plus />
              New project
            </Button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <section className="relative overflow-hidden border-b bg-grid">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-24 top-0 size-80 rounded-full bg-emerald-500/15 blur-[100px]" />
            <div className="absolute right-0 top-10 size-96 rounded-full bg-teal-500/10 blur-[120px]" />
            <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-background" />
          </div>

          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-14 lg:grid-cols-[1.05fr_0.95fr] lg:py-20">
            <div>
              <Badge
                variant="outline"
                className="mb-5 gap-1.5 rounded-full bg-background/60 py-1 pr-3 pl-1.5 text-[11px] font-medium backdrop-blur"
              >
                <span className="flex size-5 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Sparkles className="size-3" />
                </span>
                Browser-based IDE · no setup
              </Badge>

              <h1 className="max-w-xl text-4xl font-semibold tracking-[-0.035em] text-balance sm:text-5xl lg:text-[3.4rem] lg:leading-[1.02]">
                Code in the browser.
                <br />
                <span className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 bg-clip-text text-transparent">
                  See it live.
                </span>
              </h1>

              <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
                A VS Code-style workspace for HTML, CSS, JavaScript and
                TypeScript. Open files, run the live server, and export your
                project in one click.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button size="lg" onClick={() => setNewProjectOpen(true)}>
                  <Plus />
                  Start a project
                </Button>
                {lastProject ? (
                  <Button
                    size="lg"
                    variant="outline"
                    onClick={() => router.push(`/project/${lastProject.id}`)}
                  >
                    Continue “{lastProject.name}”
                    <ArrowRight />
                  </Button>
                ) : null}
              </div>

              <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <Zap className="size-3.5 text-amber-500" />
                  Monaco editor
                </span>
                <span className="flex items-center gap-1.5">
                  <MonitorPlay className="size-3.5 text-emerald-500" />
                  Instant live preview
                </span>
                <span className="flex items-center gap-1.5">
                  <FolderCode className="size-3.5 text-emerald-500" />
                  Export as ZIP
                </span>
              </div>
            </div>

            <div className="relative hidden lg:block">
              <div className="absolute -inset-6 rounded-[28px] bg-gradient-to-tr from-emerald-500/15 via-transparent to-teal-500/15 blur-2xl" />
              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0b0b0e] shadow-2xl shadow-black/30">
                <div className="flex h-9 items-center gap-1.5 border-b border-white/[0.07] px-3.5">
                  <span className="size-2.5 rounded-full bg-[#ff5f57]" />
                  <span className="size-2.5 rounded-full bg-[#febc2e]" />
                  <span className="size-2.5 rounded-full bg-[#28c840]" />
                  <span className="mx-auto flex items-center gap-1.5 font-mono text-[10px] text-white/35">
                    codeforge / portfolio
                  </span>
                </div>
                <div className="flex border-b border-white/[0.07] bg-white/[0.02]">
                  <div className="flex items-center gap-1.5 border-r border-white/[0.07] bg-white/[0.04] px-3 py-2 font-mono text-[10px] text-white/85">
                    <span className="text-orange-400">&lt;/&gt;</span>
                    index.html
                    <X className="size-2.5 text-white/30" />
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-2 font-mono text-[10px] text-white/35">
                    <span className="text-teal-400">#</span>
                    styles.css
                  </div>
                  <div className="flex items-center gap-1.5 px-3 py-2 font-mono text-[10px] text-white/35">
                    <span className="text-yellow-400">JS</span>
                    app.ts
                  </div>
                </div>
                <div className="space-y-[7px] px-5 py-4 font-mono text-[11px] leading-none">
                  <p>
                    <span className="text-emerald-400/90">&lt;section</span>{" "}
                    <span className="text-teal-300/90">class</span>
                    <span className="text-white/30">=</span>
                    <span className="text-emerald-300/90">&quot;hero&quot;</span>
                    <span className="text-emerald-400/90">&gt;</span>
                  </p>
                  <p className="pl-4">
                    <span className="text-emerald-400/90">&lt;h1&gt;</span>
                    <span className="text-white/70">Make it happen</span>
                    <span className="text-emerald-400/90">&lt;/h1&gt;</span>
                  </p>
                  <p className="pl-4">
                    <span className="text-emerald-400/90">&lt;p&gt;</span>
                    <span className="text-white/45">
                      A tiny site with a big idea.
                    </span>
                    <span className="text-emerald-400/90">&lt;/p&gt;</span>
                  </p>
                  <p className="pl-4">
                    <span className="text-emerald-400/90">&lt;button</span>{" "}
                    <span className="text-teal-300/90">onclick</span>
                    <span className="text-white/30">=</span>
                    <span className="text-emerald-300/90">&quot;ship()&quot;</span>
                    <span className="text-emerald-400/90">&gt;</span>
                    <span className="text-white/70">Ship it</span>
                    <span className="text-emerald-400/90">&lt;/button&gt;</span>
                  </p>
                  <p>
                    <span className="text-emerald-400/90">&lt;/section&gt;</span>
                  </p>
                </div>
                <div className="flex items-center justify-between border-t border-white/[0.07] bg-white/[0.02] px-4 py-2 font-mono text-[10px] text-white/35">
                  <span className="flex items-center gap-1.5">
                    <span className="size-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px] shadow-emerald-400" />
                    Live server on :3000
                  </span>
                  <span>UTF-8 · HTML</span>
                </div>
              </div>
              <div className="absolute -bottom-4 -left-6 flex items-center gap-2 rounded-lg border bg-card px-3 py-2 text-xs font-medium shadow-lg">
                <span className="flex size-5 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-500">
                  <Zap className="size-3" />
                </span>
                Preview updated
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 py-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-xl font-semibold tracking-tight">
                  Your projects
                </h2>
                {loaded ? (
                  <Badge variant="secondary" className="font-mono text-[11px]">
                    {projects.length}
                  </Badge>
                ) : null}
              </div>
              <p className="mt-1 text-sm text-muted-foreground">
                {loaded
                  ? `${projects.length} ${projects.length === 1 ? "project" : "projects"} · ${totalFiles} ${totalFiles === 1 ? "file" : "files"} stored in this browser`
                  : "Loading your workspace…"}
              </p>
            </div>

            {projects.length > 0 ? (
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search projects…"
                  className="pl-8"
                  aria-label="Search projects"
                />
                {query ? (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute top-1/2 right-2 flex size-5 -translate-y-1/2 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground"
                    aria-label="Clear search"
                  >
                    <X className="size-3" />
                  </button>
                ) : null}
              </div>
            ) : null}
          </div>

          <div className="mt-6">
            {!loaded ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div
                    key={index}
                    className="overflow-hidden rounded-xl border bg-card"
                  >
                    <Skeleton className="h-[132px] w-full rounded-none" />
                    <div className="space-y-3 p-4">
                      <Skeleton className="h-4 w-2/3" />
                      <Skeleton className="h-3 w-1/3" />
                      <Skeleton className="h-3 w-1/2" />
                    </div>
                  </div>
                ))}
              </div>
            ) : projects.length === 0 ? (
              <EmptyState onCreate={() => setNewProjectOpen(true)} />
            ) : filteredProjects.length === 0 ? (
              <div className="rounded-xl border border-dashed px-6 py-16 text-center">
                <p className="font-medium">No projects match “{query}”</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different name, or clear the search.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => setQuery("")}
                >
                  Clear search
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-5 py-6 text-xs text-muted-foreground sm:flex-row">
          <span>
            CodeForge — built with Next.js, shadcn/ui and Monaco.
          </span>
          <span>Projects are stored locally in your browser.</span>
        </div>
      </footer>

      <NewProjectDialog
        open={newProjectOpen}
        onOpenChange={setNewProjectOpen}
      />
    </div>
  );
}

function EmptyState({ onCreate }: { onCreate: () => void }) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-dashed px-6 py-20 text-center">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute left-1/2 top-0 size-72 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[80px]" />
      </div>
      <div className="relative mx-auto flex max-w-sm flex-col items-center">
        <div className="flex size-12 items-center justify-center rounded-xl border bg-card text-muted-foreground shadow-sm">
          <FolderCode className="size-5" />
        </div>
        <h3 className="mt-4 text-base font-semibold">No projects yet</h3>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
          Start from a blank starter, a landing page or a TypeScript app. Your
          first project is about ten seconds away.
        </p>
        <Button className="mt-5" onClick={onCreate}>
          <Plus />
          Create your first project
        </Button>
      </div>
    </div>
  );
}
