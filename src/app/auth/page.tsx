import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft, Check, Loader2, ShieldCheck } from "lucide-react";

import { auth, signIn } from "@/auth";
import { GithubIcon } from "@/components/github-button";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { sanitizeCallbackUrl } from "@/lib/auth-helpers";

export const metadata: Metadata = {
  title: "Sign in — CodeSaber",
  description:
    "Sign in to CodeSaber with GitHub to save, preview, fork, and share multi-file web projects.",
};

const ERROR_MESSAGES: Record<string, string> = {
  OAuthSignin: "Could not start GitHub sign-in. Please try again.",
  OAuthCallbackError: "GitHub sign-in was cancelled or failed. Please try again.",
  OAuthAccountNotLinked:
    "An account with this email already exists under a different sign-in method.",
  AccessDenied: "Access was denied during sign-in.",
  Default: "Something went wrong while signing in. Please try again.",
};

export default function AuthPage({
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
          <div className="flex items-center gap-1.5">
            <Button asChild variant="ghost" size="sm">
              <Link href="/">
                <ArrowLeft />
                Back home
              </Link>
            </Button>
            <ThemeToggle />
          </div>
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
              Preparing sign-in…
            </div>
          }
        >
          <AuthGate searchParams={searchParams} />
        </Suspense>
      </main>
    </div>
  );
}

async function AuthGate({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const callbackUrl = sanitizeCallbackUrl(params.callbackUrl);
  const errorKey = Array.isArray(params.error) ? params.error[0] : params.error;
  const errorMessage = errorKey
    ? (ERROR_MESSAGES[errorKey] ?? ERROR_MESSAGES.Default)
    : null;

  const session = await auth();
  if (session?.user) {
    if (!session.user.username) {
      redirect(
        `/onboarding/username?callbackUrl=${encodeURIComponent(callbackUrl)}`,
      );
    }
    redirect(callbackUrl);
  }

  async function handleGithubSignIn() {
    "use server";
    await signIn("github", { redirectTo: callbackUrl });
  }

  return (
    <div className="relative w-full max-w-md rounded-2xl border bg-card p-7 shadow-2xl sm:p-8">
      <div className="flex flex-col items-center text-center">
        <Badge
          variant="outline"
          className="mb-4 gap-1.5 rounded-full bg-background/60 py-1 pr-3 pl-2 text-[11px] font-medium"
        >
          <ShieldCheck className="size-3.5 text-primary" />
          GitHub OAuth
        </Badge>

        <h1 className="text-2xl font-semibold tracking-tight">
          Sign in to CodeSaber
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Connect your GitHub account to save multi-file projects in the cloud,
          claim your unique handle, and pick up from any device.
        </p>
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="mt-5 rounded-lg border border-destructive/40 bg-destructive/10 px-3.5 py-2.5 text-xs text-destructive"
        >
          {errorMessage}
        </div>
      ) : null}

      <form action={handleGithubSignIn} className="mt-6">
        <Button type="submit" size="lg" className="w-full gap-2.5">
          <GithubIcon />
          Continue with GitHub
        </Button>
      </form>

      <ul className="mt-6 space-y-2 border-t pt-5 text-xs text-muted-foreground">
        {[
          "Zero setup — start coding in Monaco right away",
          "Projects saved securely to your account",
          "Pick a unique @username after signing up",
        ].map((item) => (
          <li key={item} className="flex items-center gap-2">
            <Check className="size-3.5 shrink-0 text-emerald-500" />
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
