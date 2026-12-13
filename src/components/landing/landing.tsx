import Link from "next/link";
import {
  ArrowRight,
  Check,
  Columns2,
  Download,
  FolderCode,
  GitBranch,
  Globe2,
  MonitorPlay,
  ShieldCheck,
  Sparkles,
  Terminal,
  UserRound,
  Zap,
} from "lucide-react";

import { UserNav } from "@/components/auth/user-nav";
import { GithubButton } from "@/components/github-button";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { REPO_URL } from "@/lib/site";
import { cn } from "@/lib/utils";

const FEATURES = [
  {
    icon: Terminal,
    title: "Monaco under the hood",
    description:
      "The same editor that powers VS Code — syntax highlighting, suggestions, minimap and a familiar feel.",
  },
  {
    icon: MonitorPlay,
    title: "A live server that keeps up",
    description:
      "Start the server and watch HTML, CSS, JS and TypeScript rebuild as you type. Pick desktop, tablet or phone.",
  },
  {
    icon: Columns2,
    title: "Tabs side by side",
    description:
      "Split any tab to the right from the three-dot menu or by dragging it, so code and preview share the screen.",
  },
  {
    icon: FolderCode,
    title: "Projects, organised",
    description:
      "Create, search, rename, duplicate and delete projects from one profile. Publish them live and share them with the community.",
  },
  {
    icon: Download,
    title: "Export in one click",
    description:
      "Download the whole project as a ZIP with a generated README, or grab a single file as-is.",
  },
  {
    icon: ShieldCheck,
    title: "Local-first by design",
    description:
      "No account, no backend, no uploads. Your files are stored on this device and stay there until you export them.",
  },
];

const STEPS = [
  {
    title: "Open your profile",
    description: "Start from a blank starter, a landing page or a TypeScript task app.",
  },
  {
    title: "Write and preview",
    description: "Edit in Monaco, hit Go Live, and split the preview next to your file.",
  },
  {
    title: "Export and ship",
    description: "Download a ready-to-run ZIP or the individual files you need.",
  },
];

const MOCK_TAGS = [
  ["<section", "class", '"hero"', ">"],
  ["<h1>", "Code in the browser.", "</h1>"],
  ["<p>", "No setup. Just your ideas.", "</p>"],
  ["<button", "onclick", '"ship()"', ">", "Ship it", "</button>"],
  ["</section>", "", "", ""],
];

export function Landing() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex h-14 w-full max-w-6xl items-center justify-between px-5">
          <Link href="/" aria-label="CodeSaber home">
            <Logo />
          </Link>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground sm:flex">
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a href="#how" className="transition-colors hover:text-foreground">
              How it works
            </a>
            <a href="#open-source" className="transition-colors hover:text-foreground">
              Open source
            </a>
            <Link href="/community" className="transition-colors hover:text-foreground">
              Community
            </Link>
          </nav>
          <div className="flex items-center gap-1.5">
            <GithubButton variant="ghost" compactOnMobile />
            <ThemeToggle />
            <UserNav compact />
            <Button asChild size="sm" className="ml-0.5">
              <Link href="/dashboard">
                <UserRound />
                Profile
              </Link>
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

          <div className="relative mx-auto grid w-full max-w-6xl items-center gap-12 px-5 py-14 lg:grid-cols-[1.02fr_0.98fr] lg:py-20">
            <div>
              <Badge
                variant="outline"
                className="mb-5 gap-1.5 rounded-full bg-background/60 py-1 pr-3 pl-1.5 text-[11px] font-medium backdrop-blur"
              >
                <span className="flex size-5 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Sparkles className="size-3" />
                </span>
                Open source · Browser-based IDE
              </Badge>

              <h1 className="max-w-xl text-4xl font-semibold tracking-[-0.035em] text-balance sm:text-5xl lg:text-[3.4rem] lg:leading-[1.02]">
                Code in the browser.
                <br />
                <span className="bg-gradient-to-r from-emerald-600 via-emerald-500 to-teal-500 bg-clip-text text-transparent">
                  See it live.
                </span>
              </h1>

              <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted-foreground">
                CodeSaber is an open source, zero-setup, VS Code-style browser
                IDE and social developer platform for building, previewing,
                forking, and sharing multi-file web projects.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-3">
                <Button asChild size="lg">
                  <Link href="/dashboard?new=1">
                    <Sparkles />
                    Start a project
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline">
                  <Link href="/dashboard">
                    Open your profile
                    <ArrowRight />
                  </Link>
                </Button>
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
                  <Download className="size-3.5 text-teal-500" />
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
                    codesaber / portfolio
                  </span>
                </div>
                <div className="grid grid-cols-[1.15fr_0.85fr]">
                  <div className="border-r border-white/[0.07]">
                    <div className="flex border-b border-white/[0.07] bg-white/[0.02]">
                      <div className="flex items-center gap-1.5 border-r border-white/[0.07] bg-white/[0.04] px-3 py-2 font-mono text-[10px] text-white/85">
                        <span className="text-orange-400">&lt;/&gt;</span>
                        index.html
                      </div>
                      <div className="flex items-center gap-1.5 px-3 py-2 font-mono text-[10px] text-white/35">
                        <span className="text-teal-400">#</span>
                        styles.css
                      </div>
                    </div>
                    <div className="space-y-[7px] px-4 py-4 font-mono text-[10.5px] leading-none">
                      {MOCK_TAGS.map((line, index) => (
                        <p key={index} className={cn(index > 0 && index < 4 && "pl-3")}>
                          <span className="text-emerald-400/90">{line[0]}</span>{" "}
                          {line[1] ? (
                            <span className="text-teal-300/90">{line[1]}</span>
                          ) : null}{" "}
                          {line[2] ? (
                            <span className="text-emerald-300/90">{line[2]}</span>
                          ) : null}{" "}
                          <span className="text-emerald-400/90">{line[3]}</span>{" "}
                          {line[4] ? (
                            <span className="text-white/70">{line[4]}</span>
                          ) : null}{" "}
                          {line[5] ? (
                            <span className="text-emerald-400/90">{line[5]}</span>
                          ) : null}
                        </p>
                      ))}
                    </div>
                  </div>
                  <div className="flex flex-col bg-[#0e0e11]">
                    <div className="flex h-8 items-center gap-1.5 border-b border-white/[0.07] px-2.5 font-mono text-[9.5px] text-white/40">
                      <Globe2 className="size-3 text-emerald-400" />
                      Live Preview
                      <span className="ml-auto size-1.5 animate-pulse rounded-full bg-emerald-400" />
                    </div>
                    <div className="flex flex-1 items-center justify-center p-3">
                      <div className="w-full rounded-lg border border-white/10 bg-gradient-to-br from-emerald-500/15 to-teal-500/5 p-3.5">
                        <div className="mb-2 h-1.5 w-10 rounded-full bg-emerald-400/60" />
                        <div className="space-y-1.5">
                          <div className="h-2.5 w-4/5 rounded bg-white/70" />
                          <div className="h-2.5 w-3/5 rounded bg-white/70" />
                        </div>
                        <div className="mt-3 h-1.5 w-full rounded bg-white/15" />
                        <div className="mt-1.5 h-1.5 w-2/3 rounded bg-white/15" />
                        <div className="mt-3 h-5 w-20 rounded-md bg-emerald-400" />
                      </div>
                    </div>
                    <div className="flex items-center justify-between border-t border-white/[0.07] px-2.5 py-1.5 font-mono text-[9px] text-white/30">
                      <span>Split view</span>
                      <span>390px</span>
                    </div>
                  </div>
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

        <section id="features" className="mx-auto w-full max-w-6xl px-5 py-16 lg:py-20">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
              Everything you need
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
              A full editor without the setup
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
              Built for quick experiments, classroom demos and small projects —
              with the features you already expect from a desktop IDE.
            </p>
          </div>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="group rounded-xl border bg-card p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/5"
                >
                  <span className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="size-4" />
                  </span>
                  <h3 className="mt-4 text-sm font-semibold tracking-tight">
                    {feature.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        <section id="how" className="border-y bg-muted/30">
          <div className="mx-auto w-full max-w-6xl px-5 py-16 lg:py-20">
            <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
                  From idea to export
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
                  Three steps. No install.
                </h2>
                <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
                  CodeSaber keeps the whole loop in one tab. Open it, start
                  typing, and take the files with you when you are done.
                </p>
                <Button asChild className="mt-6">
                  <Link href="/dashboard">
                    Open your profile
                    <ArrowRight />
                  </Link>
                </Button>
              </div>

              <ol className="space-y-3">
                {STEPS.map((step, index) => (
                  <li
                    key={step.title}
                    className="flex gap-4 rounded-xl border bg-background p-4"
                  >
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-mono text-xs font-semibold text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div>
                      <h3 className="text-sm font-semibold">{step.title}</h3>
                      <p className="mt-0.5 text-[13px] leading-relaxed text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </section>

        <section id="open-source" className="mx-auto w-full max-w-6xl px-5 py-16 lg:py-20">
          <div className="relative overflow-hidden rounded-2xl border bg-card px-6 py-10 sm:px-10">
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -right-16 -top-16 size-64 rounded-full bg-emerald-500/10 blur-[70px]" />
            </div>
            <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
              <div>
                <Badge variant="secondary" className="gap-1.5 rounded-full">
                  <GitBranch className="size-3" />
                  Open source · MIT
                </Badge>
                <h2 className="mt-4 text-2xl font-semibold tracking-tight text-balance sm:text-3xl">
                  Open source, zero setup, built for the web.
                </h2>
                <p className="mt-2 max-w-xl text-[15px] leading-relaxed text-muted-foreground">
                  CodeSaber is an open-source browser IDE and social developer
                  platform under the MIT license — built with Next.js, React and
                  Monaco for building, previewing, forking, and sharing
                  multi-file web projects.
                </p>
                <ul className="mt-5 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                  {[
                    "Zero setup in your browser",
                    "Multi-file live preview",
                    "Built for forking & sharing",
                    "MIT licensed open source",
                  ].map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <Check className="size-3.5 shrink-0 text-emerald-500" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border bg-muted/40 p-4 font-mono text-[12px] leading-relaxed text-muted-foreground">
                <p className="text-foreground"># contribute to codesaber</p>
                <p className="mt-2 break-all">git clone {REPO_URL}.git</p>
                <p>cd codesaber</p>
                <p>npm install</p>
                <p>npm run dev</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <GithubButton label="View on GitHub" />
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="mt-auto border-t">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-3 px-5 py-6 text-xs text-muted-foreground sm:flex-row">
          <span className="flex items-center gap-2">
            <Logo className="text-sm" />
            <span className="hidden sm:inline">— built with Next.js, Monaco and Tailwind.</span>
          </span>
          <nav className="flex items-center gap-4">
            <Link href="/dashboard" className="transition-colors hover:text-foreground">
              Profile
            </Link>
            <Link href="/community" className="transition-colors hover:text-foreground">
              Community
            </Link>
            <a href="#features" className="transition-colors hover:text-foreground">
              Features
            </a>
            <a href="#open-source" className="transition-colors hover:text-foreground">
              License
            </a>
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors hover:text-foreground"
            >
              GitHub
            </a>
          </nav>
        </div>
      </footer>
    </div>
  );
}
