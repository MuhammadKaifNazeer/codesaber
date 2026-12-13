"use client";

import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  LogIn,
  LogOut,
  UserCheck,
  UserRound,
  Users,
} from "lucide-react";
import { signOut, useSession } from "next-auth/react";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Skeleton } from "@/components/ui/skeleton";

export function UserNav({ compact = false }: { compact?: boolean }) {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <Skeleton className="h-8 w-20 rounded-md" />;
  }

  if (!session?.user) {
    return (
      <Button asChild variant="outline" size="sm">
        <Link href="/auth">
          <LogIn />
          <span className={compact ? "hidden sm:inline" : undefined}>
            Sign in
          </span>
        </Link>
      </Button>
    );
  }

  const user = session.user;
  const handle = user.username
    ? `@${user.username}`
    : (user.name ?? "Account");
  const initials = (user.username ?? user.name ?? "U").slice(0, 2).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="gap-2 pl-1.5 pr-2.5"
          aria-label="Account menu"
        >
          {user.image ? (
            <Image
              src={user.image}
              alt={handle}
              width={20}
              height={20}
              className="size-5 rounded-full object-cover"
            />
          ) : (
            <span className="flex size-5 items-center justify-center rounded-full bg-primary/15 font-mono text-[10px] font-semibold text-primary">
              {initials}
            </span>
          )}
          <span
            className={
              compact
                ? "hidden max-w-[110px] truncate font-mono text-xs sm:inline"
                : "max-w-[120px] truncate font-mono text-xs"
            }
          >
            {handle}
          </span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel className="font-normal">
          <div className="flex flex-col space-y-1">
            <p className="truncate text-sm font-medium">
              {user.name ?? "CodeSaber User"}
            </p>
            <p className="truncate font-mono text-xs text-muted-foreground">
              {user.username ? `@${user.username}` : (user.email ?? "No username yet")}
            </p>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/dashboard">
            <LayoutDashboard /> Dashboard
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link href="/community">
            <Users /> Community
          </Link>
        </DropdownMenuItem>
        {user.username ? (
          <DropdownMenuItem asChild>
            <Link href={`/u/${user.username}`}>
              <UserRound /> Your profile
            </Link>
          </DropdownMenuItem>
        ) : null}
        {!user.username ? (
          <DropdownMenuItem asChild>
            <Link href="/onboarding/username">
              <UserCheck /> Choose username
            </Link>
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut /> Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
