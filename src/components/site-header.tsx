"use client";

import Link from "next/link";
import { UserRound, Users } from "lucide-react";
import { useSession } from "next-auth/react";

import { UserNav } from "@/components/auth/user-nav";
import { GithubButton } from "@/components/github-button";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type SiteHeaderActive = "profile" | "community";

export function SiteHeader({ active }: { active?: SiteHeaderActive }) {
  const { data: session } = useSession();
  const profileHref = session?.user?.username
    ? `/u/${session.user.username}`
    : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between gap-3 px-5">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="CodeSaber home">
            <Logo />
          </Link>
        </div>

        <nav className="flex items-center gap-1">
          <Button
            asChild
            variant="ghost"
            size="sm"
            className={cn(
              "hidden sm:inline-flex",
              active === "profile" && "bg-muted text-foreground",
            )}
          >
            <Link href={profileHref}>
              <UserRound />
              Profile
            </Link>
          </Button>
          <Button
            asChild
            variant="ghost"
            size="sm"
            className={cn(
              active === "community" && "bg-muted text-foreground",
            )}
          >
            <Link href="/community">
              <Users />
              Community
            </Link>
          </Button>
        </nav>

        <div className="flex items-center gap-1.5">
          <GithubButton variant="outline" compactOnMobile />
          <ThemeToggle />
          <UserNav compact />
        </div>
      </div>
    </header>
  );
}
