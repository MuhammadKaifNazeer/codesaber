"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  FolderCode,
  FolderPlus,
  Plus,
  Search,
  Users,
  X,
} from "lucide-react";
import { useSession } from "next-auth/react";

import { UserNav } from "@/components/auth/user-nav";
import { GithubButton } from "@/components/github-button";
import { Logo } from "@/components/logo";
import { NewProjectDialog } from "@/components/dashboard/new-project-dialog";
import { ProjectCard } from "@/components/dashboard/project-card";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useProjects } from "@/hooks/use-projects";

export function Dashboard() {
  const { data: session } = useSession();
  const { projects, loaded } = useProjects();
  const [query, setQuery] = React.useState("");
  const [newProjectOpen, setNewProjectOpen] = React.useState(false);

  // The landing page links to /dashboard?new=1 to jump straight into the
  // create-project flow. Read it once, then drop it from the URL.
  React.useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    if (params.get("new") !== "1") return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-time deep link from the landing page
    setNewProjectOpen(true);
    window.history.replaceState(null, "", "/dashboard");
  }, []);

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
  const publicCount = projects.filter(
    (project) => project.visibility === "public",
  ).length;
  const publishedCount = projects.filter(
    (project) => project.publishedSlug,
  ).length;
  const user = session?.user;

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5">
          <div className="flex items-center gap-3">
            <Link href="/" aria-label="CodeSaber home">
              <Logo />
            </Link>
            <span className="hidden h-4 w-px bg-border sm:block" />
            <span className="hidden text-xs font-medium text-muted-foreground sm:block">
              Dashboard
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href="/">
                <ArrowLeft />
                Home
              </Link>
            </Button>
            <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
              <Link href="/community">
                <Users />
                Community
              </Link>
            </Button>
            <GithubButton variant="outline" compactOnMobile />
            <ThemeToggle />
            <UserNav compact />
            <Button
              size="sm"
              className="ml-0.5"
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
            <div className="absolute -left-24 top-0 size-72 rounded-full bg-emerald-500/10 blur-[100px]" />
            <div className="absolute right-0 top-0 size-80 rounded-full bg-teal-500/[0.07] blur-[110px]" />
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-b from-transparent to-background" />
          </div>

          <div className="relative mx-auto w-full max-w-6xl px-5 py-10 sm:py-12">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <Badge
                  variant="outline"
                  className="mb-3 gap-1.5 rounded-full bg-background/60 py-1 pr-3 pl-1.5 text-[11px] font-medium backdrop-blur"
                >
                  <span className="flex size-5 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <FolderCode className="size-3" />
                  </span>
                  {session?.user?.username
                    ? `@${session.user.username} · Cloud workspace`
                    : "Cloud workspace"}
                </Badge>
                <h1 className="text-3xl font-semibold tracking-[-0.03em] sm:text-4xl">
                  Your projects
                </h1>
                <p className="mt-2 max-w-lg text-sm leading-relaxed text-muted-foreground">
                  Every project is saved to your CodeSaber account in
                  PostgreSQL. Open a workspace, create another, or export your
                  code anytime.
                </p>
              </div>

              <div className="flex w-full flex-col gap-3 sm:w-72">
                {user ? (
                  <div className="rounded-2xl border bg-card/80 p-4 shadow-sm backdrop-blur">
                    <div className="flex items-center gap-3">
                      {user.image ? (
                        <Image
                          src={user.image}
                          alt={user.name ?? "Your avatar"}
                          width={44}
                          height={44}
                          className="size-11 rounded-full object-cover ring-1 ring-border"
                        />
                      ) : (
                        <span className="flex size-11 items-center justify-center rounded-full bg-primary/15 font-mono text-sm font-semibold text-primary">
                          {(user.username ?? user.name ?? "U")
                            .slice(0, 2)
                            .toUpperCase()}
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold">
                          {user.name ?? "CodeSaber user"}
                        </p>
                        <p className="truncate font-mono text-xs text-muted-foreground">
                          {user.username
                            ? `@${user.username}`
                            : (user.email ?? "No username")}
                        </p>
                      </div>
                    </div>

                    <dl className="mt-3.5 grid grid-cols-3 gap-px overflow-hidden rounded-lg border bg-border text-center">
                      {[
                        ["Projects", projects.length],
                        ["Public", publicCount],
                        ["Live", publishedCount],
                      ].map(([label, value]) => (
                        <div key={label} className="bg-background/80 px-1 py-2">
                          <dd className="font-mono text-sm font-semibold">
                            {value}
                          </dd>
                          <dt className="mt-0.5 text-[10px] text-muted-foreground">
                            {label}
                          </dt>
                        </div>
                      ))}
                    </dl>

                    <Button
                      asChild
                      variant="ghost"
                      size="sm"
                      className="mt-2.5 w-full justify-between"
                    >
                      <Link href={user.username ? `/u/${user.username}` : "/onboarding/username"}>
                        View your profile
                        <ArrowUpRight />
                      </Link>
                    </Button>
                  </div>
                ) : null}

                <Button onClick={() => setNewProjectOpen(true)}>
                  <FolderPlus />
                  New project
                </Button>
              </div>
            </div>

            {loaded ? (
              <dl className="mt-8 grid max-w-md grid-cols-3 gap-px overflow-hidden rounded-xl border bg-border text-sm">
                {[
                  ["Projects", projects.length],
                  ["Files", totalFiles],
                  ["Stored", "PostgreSQL"],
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
              <h2 className="text-sm font-semibold tracking-tight">All projects</h2>
              {loaded ? (
                <Badge variant="secondary" className="font-mono text-[11px]">
                  {projects.length}
                </Badge>
              ) : null}
              <p className="text-xs text-muted-foreground">
                {loaded
                  ? `${totalFiles} ${totalFiles === 1 ? "file" : "files"} total`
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
            CodeSaber — built with Next.js, shadcn/ui and Monaco.
          </span>
          <span>Projects are stored in Neon PostgreSQL.</span>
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
