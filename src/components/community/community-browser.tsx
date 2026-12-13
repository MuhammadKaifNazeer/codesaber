"use client";

import * as React from "react";
import Link from "next/link";
import { GitFork, Globe2, Search, Sparkles, Star, Users, X } from "lucide-react";

import { CommunityProjectCard } from "@/components/community/community-project-card";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import type { ProjectWithMeta } from "@/lib/types";

export function CommunityBrowser() {
  const [projects, setProjects] = React.useState<ProjectWithMeta[] | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [query, setQuery] = React.useState("");

  React.useEffect(() => {
    let cancelled = false;

    fetch("/api/community")
      .then(async (response) => {
        if (!response.ok) throw new Error("Could not load community projects");
        const data = (await response.json()) as {
          projects?: ProjectWithMeta[];
        };
        return Array.isArray(data.projects) ? data.projects : [];
      })
      .then((fetched) => {
        if (!cancelled) setProjects(fetched);
      })
      .catch(() => {
        if (!cancelled) {
          setError("Could not load community projects. Try again shortly.");
          setProjects([]);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const filtered = React.useMemo(() => {
    if (!projects) return [];
    const normalized = query.trim().toLowerCase();
    if (!normalized) return projects;
    return projects.filter((project) => {
      const haystack = [
        project.name,
        project.description,
        project.owner?.username ?? "",
        project.owner?.name ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return haystack.includes(normalized);
    });
  }, [projects, query]);

  const totalStars = (projects ?? []).reduce(
    (total, project) => total + project.starCount,
    0,
  );
  const totalForks = (projects ?? []).reduce(
    (total, project) => total + project.forkCount,
    0,
  );

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader active="community" />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b bg-grid">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-24 top-0 size-72 rounded-full bg-emerald-500/10 blur-[100px]" />
            <div className="absolute right-0 top-0 size-80 rounded-full bg-teal-500/[0.07] blur-[110px]" />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-background" />
          </div>

          <div className="relative mx-auto w-full max-w-6xl px-5 py-12 sm:py-14">
            <Badge
              variant="outline"
              className="mb-4 gap-1.5 rounded-full bg-background/60 py-1 pr-3 pl-1.5 text-[11px] font-medium backdrop-blur"
            >
              <span className="flex size-5 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Users className="size-3" />
              </span>
              Community
            </Badge>
            <h1 className="max-w-2xl text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
              Projects from the CodeSaber community
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
              Browse public projects, preview them instantly, star the ones you
              love, and fork any project into your own workspace.
            </p>

            {projects ? (
              <dl className="mt-7 grid max-w-md grid-cols-3 gap-px overflow-hidden rounded-xl border bg-border text-sm">
                {[
                  ["Projects", projects.length],
                  ["Stars", totalStars],
                  ["Forks", totalForks],
                ].map(([label, value]) => (
                  <div key={label} className="bg-background/80 px-3 py-2.5">
                    <dt className="text-[11px] text-muted-foreground">{label}</dt>
                    <dd className="mt-0.5 font-mono text-sm font-medium">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>
            ) : null}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 py-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-sm font-semibold tracking-tight">
                Public projects
              </h2>
              {projects ? (
                <Badge variant="secondary" className="font-mono text-[11px]">
                  {filtered.length}
                </Badge>
              ) : null}
            </div>

            {projects && projects.length > 0 ? (
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search projects or people…"
                  className="pl-8"
                  aria-label="Search community projects"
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
            {projects === null ? (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {Array.from({ length: 6 }).map((_, index) => (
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
            ) : error ? (
              <div className="rounded-xl border border-dashed px-6 py-16 text-center">
                <p className="font-medium">{error}</p>
              </div>
            ) : projects.length === 0 ? (
              <div className="relative overflow-hidden rounded-2xl border border-dashed px-6 py-20 text-center">
                <div className="pointer-events-none absolute inset-0">
                  <div className="absolute left-1/2 top-0 size-72 -translate-x-1/2 rounded-full bg-emerald-500/10 blur-[80px]" />
                </div>
                <div className="relative mx-auto flex max-w-sm flex-col items-center">
                  <div className="flex size-12 items-center justify-center rounded-xl border bg-card text-muted-foreground shadow-sm">
                    <Globe2 className="size-5" />
                  </div>
                  <h3 className="mt-4 text-base font-semibold">
                    No public projects yet
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                    Be the first to share something. Publish a project or set
                    its visibility to public.
                  </p>
                  <Button asChild className="mt-5">
                    <Link href="/dashboard">
                      <Sparkles />
                      Start building
                    </Link>
                  </Button>
                </div>
              </div>
            ) : filtered.length === 0 ? (
              <div className="rounded-xl border border-dashed px-6 py-16 text-center">
                <p className="font-medium">No projects match “{query}”</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  Try a different name, description or username.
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
                {filtered.map((project) => (
                  <CommunityProjectCard key={project.id} project={project} />
                ))}
              </div>
            )}
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-5 rounded-xl border bg-card/50 px-5 py-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1.5">
              <Star className="size-3.5 text-amber-500" />
              Star projects you like
            </span>
            <span className="flex items-center gap-1.5">
              <GitFork className="size-3.5" />
              Fork any project into your workspace
            </span>
            <span className="flex items-center gap-1.5">
              <Globe2 className="size-3.5 text-emerald-500" />
              Every public project gets a live preview
            </span>
          </div>
        </section>
      </main>

      <footer className="border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-5 py-6 text-xs text-muted-foreground sm:flex-row">
          <span>CodeSaber — build, preview, fork and share.</span>
          <Link
            href="/dashboard"
            className="transition-colors hover:text-foreground"
          >
            Go to your dashboard
          </Link>
        </div>
      </footer>
    </div>
  );
}
