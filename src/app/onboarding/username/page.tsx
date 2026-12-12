import { Suspense } from "react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Loader2, LogOut, Sparkles } from "lucide-react";

import { auth, signOut } from "@/auth";
import { UsernameForm } from "@/components/auth/username-form";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { sanitizeCallbackUrl } from "@/lib/auth-helpers";

export const metadata: Metadata = {
  title: "Choose your username — CodeSaber",
  description: "Pick a unique CodeSaber username to finish setting up your account.",
};

function suggestHandle(name: string | null | undefined): string {
  if (!name) return "";
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, "-")
    .replace(/^[-_]+|[-_]+$/g, "")
    .slice(0, 24);
  return cleaned.length >= 3 ? cleaned : "";
}

export default function UsernameOnboardingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5">
          <Link href="/" aria-label="CodeSaber home">
            <Logo />
          </Link>
          <ThemeToggle />
        </div>
      </header>

      <main className="relative flex flex-1 items-center justify-center overflow-hidden bg-grid px-5 py-12">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute left-1/4 top-1/4 size-80 rounded-full bg-emerald-500/10 blur-[110px]" />
          <div className="absolute right-1/4 bottom-1/4 size-80 rounded-full bg-teal-500/10 blur-[110px]" />
        </div>

        <Suspense
          fallback={
            <div className="relative flex items-center gap-2 rounded-2xl border bg-card px-8 py-10 text-sm text-muted-foreground shadow-xl">
              <Loader2 className="size-4 animate-spin" />
              Loading your profile…
            </div>
          }
        >
          <UsernameGate searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function UsernameGate({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await auth();
  const params = await searchParams;
  const callbackUrl = sanitizeCallbackUrl(params.callbackUrl);

  if (!session?.user) {
    redirect(`/auth?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  }

  if (session.user.username) {
    redirect(callbackUrl);
  }

  async function handleSignOut() {
    "use server";
    await signOut({ redirectTo: "/" });
  }

  return (
    <div className="relative w-full max-w-md rounded-2xl border bg-card p-7 shadow-2xl sm:p-8">
      <div className="flex flex-col items-center text-center">
        <Badge
          variant="outline"
          className="mb-4 gap-1.5 rounded-full bg-background/60 py-1 pr-3 pl-2 text-[11px] font-medium"
        >
          <Sparkles className="size-3.5 text-primary" />
          One last step
        </Badge>

        {session.user.image ? (
          <Image
            src={session.user.image}
            alt={session.user.name ?? "GitHub avatar"}
            width={56}
            height={56}
            className="mb-3 size-14 rounded-full border object-cover shadow-sm"
          />
        ) : null}

        <h1 className="text-2xl font-semibold tracking-tight">
          Claim your username
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Choose a unique handle for your CodeSaber profile
          {session.user.name ? `, ${session.user.name}` : ""}.
        </p>
      </div>

      <UsernameForm
        callbackUrl={callbackUrl}
        initialSuggestion={suggestHandle(session.user.name)}
      />

      <form action={handleSignOut} className="mt-5 border-t pt-4 text-center">
        <Button
          type="submit"
          variant="ghost"
          size="sm"
          className="text-xs text-muted-foreground"
        >
          <LogOut className="size-3.5" />
          Sign out and switch account
        </Button>
      </form>
    </div>
  );
}
