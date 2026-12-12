# CodeSaber

[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](LICENSE)

CodeSaber is an open source, zero-setup, VS Code-style browser IDE and social
developer platform for building, previewing, forking, and sharing multi-file
web projects. Write HTML, CSS, JavaScript and TypeScript, watch a live preview
update as you type, split files and the preview side by side, and export your
project as a ZIP — no setup or local install required.

Everything runs cleanly on the web: projects and user accounts are stored in Neon PostgreSQL with Drizzle ORM, authentication uses Auth.js with GitHub OAuth, the editor is Monaco, and TypeScript is compiled on the fly with Sucrase.

## Features

- **Landing page + dashboard** — a marketing page at `/` introduces the app,
  while `/dashboard` is a focused projects view with starter templates, search,
  rename, duplicate, delete and export.
- **VS Code-style workspace** — activity bar, resizable file explorer, tab bar,
  status bar, Explorer/settings shortcuts and a familiar layout.
- **Split view** — open two tabs side by side (two files, or a file and the live
  preview). Use a tab's `⋯` menu → **Open to the side**, drag a tab into the
  editor, or press <kbd>Ctrl/Cmd</kbd> + <kbd>\</kbd>. The divider is resizable,
  the focused pane is highlighted, and each pane keeps its own tab.
- **New file dialog** — required name and file type fields with a live final
  filename preview. Supported types: HTML, CSS, JavaScript, TypeScript, JSON,
  Markdown, SVG and plain text, each with starter content.
- **Monaco editing** — custom emerald dark and light themes, syntax
  highlighting for HTML, CSS, JS/TS, JSON, Markdown and SVG, minimap, word wrap
  and font size preferences.
- **Live server** — opens a preview tab that rebuilds as you type, with desktop,
  tablet and phone viewports. A red **Server stopped** badge appears beside the
  URL bar whenever the server is off.
- **Standalone preview** — open the preview in its own tab; edits in the editor
  are pushed across tabs via `BroadcastChannel` and `storage` events.
- **TypeScript in the browser** — `.ts` files referenced from HTML are
  transpiled with Sucrase and injected into the preview.
- **Export** — download the whole project as a ZIP (plus a README) or download
  the active file on its own.
- **GitHub OAuth + unique usernames** — sign in at `/auth` via Auth.js and claim a unique `@username` during onboarding.
- **Neon PostgreSQL persistence** — projects, files, users, and sessions are persisted in Neon PostgreSQL via Drizzle ORM; open editor tabs and split view survive page reloads.
- **Dark / light theme** — powered by `next-themes`, including matching Monaco
  themes.

## Getting started

```bash
git clone https://github.com/MuhammadKaifNazeer/codesaber.git
cd codesaber
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the landing page and
[`/dashboard`](http://localhost:3000/dashboard) for your projects.

```bash
npm run lint   # ESLint (includes React Compiler rules)
npm run build  # production build + type check
npm start      # serve the production build
```

### Configuration

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Neon PostgreSQL connection string used by Drizzle ORM and Auth.js. |
| `AUTH_SECRET` | Yes | Secret used by Auth.js to sign session tokens. |
| `GITHUB_CLIENT_ID` | Yes | GitHub OAuth App Client ID. |
| `GITHUB_CLIENT_SECRET` | Yes | GitHub OAuth App Client Secret. |
| `NEXT_PUBLIC_REPO_URL` | No | Overrides the public repository URL used for GitHub links (defaults to `https://github.com/MuhammadKaifNazeer/codesaber`). |

Copy `.env.example` to `.env.local` to set it.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| <kbd>Ctrl/Cmd</kbd> + <kbd>S</kbd> | Save (persist immediately) |
| <kbd>Ctrl/Cmd</kbd> + <kbd>B</kbd> | Toggle the explorer sidebar |
| <kbd>Ctrl/Cmd</kbd> + <kbd>\</kbd> | Split the active tab / close split view |

## How it works

| Area | Implementation |
| --- | --- |
| Projects | `src/hooks/use-projects.tsx` & `src/app/api/projects/` — synced to Neon PostgreSQL via Drizzle ORM (`src/db/schema.ts`) |
| Auth | `src/auth.ts` — Auth.js with GitHub OAuth, Drizzle adapter, and unique `@username` onboarding |
| Templates | `src/lib/templates.ts` — starter, landing page and TypeScript task app |
| Preview | `src/lib/preview.ts` — inlines stylesheets, compiles TypeScript, injects scripts and an error overlay |
| Cross-tab sync | `src/lib/storage.ts` — `BroadcastChannel` plus a `useSyncExternalStore` adapter |
| Editor | `@monaco-editor/react`, loaded from CDN, with custom themes in `src/components/editor/code-editor.tsx` |
| Split view | `src/components/editor/workspace.tsx` — pane state, focused pane, drag-and-drop and divider resizing |
| Export | `src/lib/download.ts` — JSZip for full projects, blob downloads for single files |

### Routes

- `/` — landing page
- `/auth` — GitHub OAuth sign-in page
- `/onboarding/username` — unique `@username` selection after sign-up
- `/dashboard` — project dashboard (`/dashboard?new=1` opens the New Project dialog)
- `/project/[id]` — the workspace
- `/preview/[id]` — full-page live preview

## Project structure

```
src/
├── app/                  # routes, layout, global theme tokens
├── components/
│   ├── landing/          # marketing landing page
│   ├── dashboard/        # dashboard, project cards, new-project dialog
│   ├── editor/           # workspace, explorer, tabs, Monaco, preview, settings
│   ├── preview/          # standalone preview route UI
│   └── ui/               # shadcn/ui primitives
├── hooks/                # projects store, editor settings
└── lib/                  # types, templates, preview compiler, storage, downloads
```

## Contributing

Contributions are welcome — bug reports, feature ideas and pull requests.

1. Fork the repository and create a branch: `git checkout -b feat/my-change`.
2. Make your change and keep `npm run lint` and `npx tsc --noEmit` clean.
3. Describe what changed and why in the pull request.

Please keep the existing structure and naming conventions, and avoid committing
generated files (`.next/`, `node_modules/`, build output).

## Notes and limitations

- Projects are scoped to the browser profile that created them. Clearing site
  data removes them, and they are not synced between devices.
- TypeScript is transpiled, not type-checked, inside the preview. Exported
  projects with `.ts` files need to be transpiled before running locally (the
  generated README in the ZIP explains this).
- The preview iframe is sandboxed with `allow-scripts allow-same-origin`, which
  is required for `srcDoc` previews that touch storage/DOM APIs.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Auth.js · Drizzle ORM · Neon PostgreSQL · Tailwind CSS v4 ·
shadcn/ui (Radix) · Monaco Editor · next-themes · Sucrase · JSZip · Lucide icons

## License

[MIT](LICENSE) © Muhammad Kaif Nazeer
