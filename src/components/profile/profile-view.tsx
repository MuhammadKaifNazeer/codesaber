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
  LayoutDashboard,
  Loader2,
  Star,
  UserRound,
} from "lucide-react";

import { CommunityProjectCard } from "@/components/community/community-project-card";
import { SiteHeader } from "@/components/site-header";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
  const [data, setData] = React.useState<ProfileResponse | null>(null);
  const [loaded, setLoaded] = React.useState(false);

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
                  <>
                    <Button asChild variant="outline" size="sm">
                      <Link href="/dashboard">
                        <LayoutDashboard />
                        Dashboard
                      </Link>
                    </Button>
                    <Button asChild size="sm">
                      <Link href="/dashboard?new=1">
                        <FolderCode />
                        New project
                      </Link>
                    </Button>
                  </>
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
                  { label: "Projects", value: stats.projects, icon: FolderCode },
                  { label: "Public", value: stats.publicProjects, icon: Globe2 },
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
          <div className="flex items-center gap-2.5">
            <h2 className="text-sm font-semibold tracking-tight">
              {isOwner ? "Your projects" : "Public projects"}
            </h2>
            <Badge variant="secondary" className="font-mono text-[11px]">
              {projects.length}
            </Badge>
            {!isOwner ? (
              <span className="text-xs text-muted-foreground">
                Private projects stay visible only to their owner.
              </span>
            ) : null}
          </div>

          <div className="mt-6">
            {projects.length === 0 ? (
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
                <Button asChild className="mt-5">
                  <Link href={isOwner ? "/dashboard?new=1" : "/community"}>
                    {isOwner ? (
                      <>
                        <FolderCode />
                        New project
                      </>
                    ) : (
                      <>
                        <Globe2 />
                        Explore community
                      </>
                    )}
                  </Link>
                </Button>
              </div>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {projects.map((project) => (
                  <CommunityProjectCard
                    key={project.id}
                    project={project}
                    href={
                      isOwner
                        ? `/project/${project.id}`
                        : `/community/${project.id}`
                    }
                    showVisibility={isOwner}
                  />
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
