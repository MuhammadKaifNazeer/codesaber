"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  CalendarDays,
  FolderCode,
  GitFork,
  Globe2,
  Loader2,
  Plus,
  Search,
  Star,
  UserRound,
  X,
} from "lucide-react";

import { CommunityProjectCard } from "@/components/community/community-project-card";
import { NewProjectDialog } from "@/components/dashboard/new-project-dialog";
import { ProjectCard } from "@/components/dashboard/project-card";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useProjects } from "@/hooks/use-projects";
import { formatFullDate } from "@/lib/format";
import type { ProjectWithMeta } from "@/lib/types";

interface ProfileResponse {
  user: {
    id: string;
    username: string | null;
    name: string | null;
    image: string | null;
    bio: string | null;
    createdAt: number;
  };
  projects: ProjectWithMeta[];
  isOwner: boolean;
  stats: {
    projects: number;
    publicProjects: number;
    stars: number;
    forks: number;
  };
}

export function ProfileView({ username }: { username: string }) {
  const { projects: ownProjects, loaded: ownLoaded } = useProjects();
  const [data, setData] = React.useState<ProfileResponse | null>(null);
  const [loaded, setLoaded] = React.useState(false);
  const [query, setQuery] = React.useState("");
  // `/dashboard?new=1` redirects here, so open the create dialog right away.
  const [newProjectOpen, setNewProjectOpen] = React.useState(() =>
    typeof window === "undefined"
      ? false
      : new URLSearchParams(window.location.search).get("new") === "1",
  );

  React.useEffect(() => {
    let cancelled = false;

    fetch(`/api/users/${encodeURIComponent(username)}`)
      .then(async (response) => {
        if (!response.ok) return null;
        return (await response.json()) as ProfileResponse;
      })
      .then((fetched) => {
        if (cancelled) return;
        setData(fetched);
        setLoaded(true);
      })
      .catch(() => {
        if (cancelled) return;
        setData(null);
        setLoaded(true);
      });

    return () => {
      cancelled = true;
    };
  }, [username]);

  // Drop the one-shot `?new=1` query once it has done its job.
  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("new") !== "1") return;
    window.history.replaceState(null, "", window.location.pathname);
  }, []);

  if (!loaded) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <SiteHeader active="profile" />
        <div className="flex flex-1 items-center justify-center">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="size-4 animate-spin" />
            Loading profile…
          </div>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="flex min-h-screen flex-col bg-background">
        <SiteHeader active="profile" />
        <div className="grid flex-1 place-items-center p-6">
          <div className="flex max-w-sm flex-col items-center rounded-2xl border bg-card px-8 py-10 text-center shadow-xl">
            <div className="flex size-11 items-center justify-center rounded-xl border bg-muted text-muted-foreground">
              <UserRound className="size-5" />
            </div>
            <h1 className="mt-5 text-xl font-semibold tracking-tight">
              Profile not found
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
              No CodeSaber user is using this username.
            </p>
            <Button asChild className="mt-6">
              <Link href="/community">
                <ArrowLeft />
                Browse community
              </Link>
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const { user, projects, isOwner, stats } = data;
  const handle = user.username ? `@${user.username}` : "CodeSaber user";
  const initials = (user.username ?? user.name ?? "U")
    .slice(0, 2)
    .toUpperCase();

  // Owners see the live project list from the workspace store so creating,
  // renaming, deleting or re-publishing updates this page immediately.
  const ownerProjects = ownProjects;
  const visibleProjects = isOwner ? ownerProjects : projects;
  const projectCount = isOwner ? ownerProjects.length : stats.projects;
  const publicCount = isOwner
    ? ownerProjects.filter((project) => project.visibility === "public").length
    : stats.publicProjects;

  const normalizedQuery = query.trim().toLowerCase();
  const filteredProjects = normalizedQuery
    ? visibleProjects.filter((project) =>
        [project.name, project.description]
          .join(" ")
          .toLowerCase()
          .includes(normalizedQuery),
      )
    : visibleProjects;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader active="profile" />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b bg-grid">
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute -left-24 top-0 size-72 rounded-full bg-emerald-500/10 blur-[100px]" />
            <div className="absolute right-0 top-0 size-80 rounded-full bg-teal-500/[0.07] blur-[110px]" />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-background" />
          </div>

          <div className="relative mx-auto w-full max-w-6xl px-5 py-10 sm:py-12">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex items-start gap-4">
                {user.image ? (
                  <Image
                    src={user.image}
                    alt={user.name ?? "Profile avatar"}
                    width={80}
                    height={80}
                    className="size-20 rounded-2xl object-cover ring-1 ring-border"
                  />
                ) : (
                  <span className="flex size-20 items-center justify-center rounded-2xl bg-primary/15 font-mono text-xl font-semibold text-primary ring-1 ring-border">
                    {initials}
                  </span>
                )}

                <div className="min-w-0">
                  <h1 className="truncate text-2xl font-semibold tracking-[-0.03em] sm:text-3xl">
                    {user.name ?? user.username ?? "CodeSaber user"}
                  </h1>
                  <p className="mt-1 truncate font-mono text-sm text-muted-foreground">
                    {handle}
                  </p>
                  {user.bio ? (
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
                      {user.bio}
                    </p>
                  ) : null}
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <CalendarDays className="size-3.5" />
                    Joined {formatFullDate(user.createdAt)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {isOwner ? (
                  <Button size="sm" onClick={() => setNewProjectOpen(true)}>
                    <Plus />
                    New project
                  </Button>
                ) : (
                  <Button asChild variant="outline" size="sm">
                    <Link href="/community">
                      <Globe2 />
                      Explore community
                    </Link>
                  </Button>
                )}
              </div>
            </div>

            <dl className="mt-8 grid max-w-xl grid-cols-2 gap-px overflow-hidden rounded-xl border bg-border text-sm sm:grid-cols-4">
              {(
                [
                  { label: "Projects", value: projectCount, icon: FolderCode },
                  { label: "Public", value: publicCount, icon: Globe2 },
                  { label: "Stars", value: stats.stars, icon: Star },
                  { label: "Forks", value: stats.forks, icon: GitFork },
                ] as const
              ).map((stat) => {
                const StatIcon = stat.icon;
                return (
                  <div key={stat.label} className="bg-background/80 px-3 py-3">
                    <dt className="flex items-center gap-1 text-[11px] text-muted-foreground">
                      <StatIcon className="size-3" />
                      {stat.label}
                    </dt>
                    <dd className="mt-0.5 font-mono text-lg font-semibold">
                      {stat.value}
                    </dd>
                  </div>
                );
              })}
            </dl>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-5 py-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2.5">
              <h2 className="text-sm font-semibold tracking-tight">
                {isOwner ? "Your projects" : "Public projects"}
              </h2>
              <Badge variant="secondary" className="font-mono text-[11px]">
                {filteredProjects.length}
              </Badge>
              {!isOwner ? (
                <span className="text-xs text-muted-foreground">
                  Private projects stay visible only to their owner.
                </span>
              ) : null}
            </div>

            {isOwner && visibleProjects.length > 0 ? (
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search your projects…"
                  className="pl-8"
                  aria-label="Search your projects"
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
            {isOwner && !ownLoaded ? (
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
            ) : filteredProjects.length === 0 && normalizedQuery ? (
              <div className="rounded-xl border border-dashed px-6 py-16 text-center">
                <p className="font-medium">No projects match “{query}”</p>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => setQuery("")}
                >
                  Clear search
                </Button>
              </div>
            ) : visibleProjects.length === 0 ? (
              <div className="rounded-xl border border-dashed px-6 py-16 text-center">
                <div className="mx-auto flex size-12 items-center justify-center rounded-xl border bg-card text-muted-foreground shadow-sm">
                  <Globe2 className="size-5" />
                </div>
                <p className="mt-4 font-medium">
                  {isOwner
                    ? "You have not created a project yet"
                    : "No public projects yet"}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {isOwner
                    ? "Start with a template and make something worth sharing."
                    : "Check back later, or explore other community projects."}
                </p>
                {isOwner ? (
                  <Button className="mt-5" onClick={() => setNewProjectOpen(true)}>
                    <Plus />
                    New project
                  </Button>
                ) : (
                  <Button asChild className="mt-5">
                    <Link href="/community">
                      <Globe2 />
                      Explore community
                    </Link>
                  </Button>
                )}
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {filteredProjects.map((project) =>
                  isOwner ? (
                    <ProjectCard key={project.id} project={project} />
                  ) : (
                    <CommunityProjectCard
                      key={project.id}
                      project={project as ProjectWithMeta}
                      href={`/community/${project.id}`}
                    />
                  ),
                )}
              </div>
            )}
          </div>
        </section>
      </main>

      {isOwner ? (
        <NewProjectDialog
          open={newProjectOpen}
          onOpenChange={setNewProjectOpen}
        />
      ) : null}
    </div>
  );
}
