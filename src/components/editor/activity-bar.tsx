"use client";

import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  Download,
  Files,
  MonitorPlay,
  Settings,
  Settings2,
} from "lucide-react";

import { LogoMark } from "@/components/logo";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

interface ActivityBarProps {
  sidebarOpen: boolean;
  live: boolean;
  onToggleSidebar: () => void;
  onGoLive: () => void;
  onExport: () => void;
  onOpenProjectSettings: () => void;
  onOpenSettings: () => void;
}

function ActivityButton({
  label,
  active,
  onClick,
  children,
  className,
}: {
  label: string;
  active?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          aria-pressed={active}
          className={cn(
            "relative flex size-12 items-center justify-center text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:text-foreground",
            active && "text-foreground",
            className,
          )}
        >
          {active ? (
            <span className="absolute left-0 top-1/2 h-6 w-0.5 -translate-y-1/2 rounded-r bg-primary" />
          ) : null}
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

function ProfileButton() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return <div className="size-8 animate-pulse rounded-full bg-muted" />;
  }

  const user = session?.user;
  if (!user) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Link
            href="/auth"
            className="flex size-8 items-center justify-center rounded-full border bg-muted text-[10px] font-semibold text-muted-foreground transition-colors hover:bg-muted/70 hover:text-foreground"
            aria-label="Sign in"
          >
            ?
          </Link>
        </TooltipTrigger>
        <TooltipContent side="right">Sign in</TooltipContent>
      </Tooltip>
    );
  }

  const href = user.username ? `/u/${user.username}` : "/dashboard";
  const initials = (user.username ?? user.name ?? "U")
    .slice(0, 2)
    .toUpperCase();

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Link
          href={href}
          aria-label={user.username ? `@${user.username} profile` : "Your profile"}
          className="flex size-8 items-center justify-center overflow-hidden rounded-full ring-1 ring-border transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring"
        >
          {user.image ? (
            <Image
              src={user.image}
              alt={user.name ?? "Profile"}
              width={32}
              height={32}
              className="size-8 object-cover"
            />
          ) : (
            <span className="flex size-8 items-center justify-center bg-primary/15 font-mono text-[10px] font-semibold text-primary">
              {initials}
            </span>
          )}
        </Link>
      </TooltipTrigger>
      <TooltipContent side="right">
        {user.username ? `@${user.username}` : "Your profile"}
      </TooltipContent>
    </Tooltip>
  );
}

export function ActivityBar({
  sidebarOpen,
  live,
  onToggleSidebar,
  onGoLive,
  onExport,
  onOpenProjectSettings,
  onOpenSettings,
}: ActivityBarProps) {
  return (
    <div className="z-40 flex w-12 shrink-0 flex-col items-center border-r border-editor-border bg-chrome">
      <Link
        href="/dashboard"
        className="flex h-12 w-12 items-center justify-center"
        aria-label="Back to your profile"
      >
        <LogoMark className="size-6 rounded-md" />
      </Link>

      <div className="mt-1 flex flex-col items-center">
        <ActivityButton
          label="Explorer"
          active={sidebarOpen}
          onClick={onToggleSidebar}
        >
          <Files className="size-[18px]" />
        </ActivityButton>
        <ActivityButton label="Live server" active={live} onClick={onGoLive}>
          <MonitorPlay
            className={cn("size-[18px]", live && "text-emerald-500")}
          />
        </ActivityButton>
        <ActivityButton label="Export project" onClick={onExport}>
          <Download className="size-[18px]" />
        </ActivityButton>
      </div>

      <div className="mt-auto flex flex-col items-center gap-1 pb-2">
        <ActivityButton
          label="Project settings"
          onClick={onOpenProjectSettings}
        >
          <Settings className="size-[18px]" />
        </ActivityButton>
        <ActivityButton label="Editor settings" onClick={onOpenSettings}>
          <Settings2 className="size-[18px]" />
        </ActivityButton>
        <div className="flex size-10 items-center justify-center">
          <ProfileButton />
        </div>
      </div>
    </div>
  );
}
