# CodeForge

A browser-based code editor with a VS Code-style workspace. Write HTML, CSS,
JavaScript and TypeScript, watch a live preview update as you type, and export
your project as a ZIP — no account, backend or build step required.

Everything runs in the browser: projects live in `localStorage`, the editor is
Monaco, and TypeScript is compiled on the fly with Sucrase.

## Features

- **Dashboard** — create projects from starter templates, search, rename,
  duplicate, delete and export from a single place.
- **VS Code-style editor** — activity bar, file explorer, tab bar with close
  buttons, status bar, Explorer/settings shortcuts and a command palette-free
  but familiar layout.
- **Monaco editing** — custom dark and light themes, syntax highlighting for
  HTML, CSS, JS/TS, JSON, Markdown and SVG, minimap, word wrap and font size
  preferences.
- **Live server** — opens a preview tab that rebuilds as you type, with desktop,
  tablet and phone viewports.
- **Standalone preview** — open the preview in its own tab; edits in the editor
  are pushed across tabs via `BroadcastChannel` and `storage` events.
- **TypeScript in the browser** — `.ts` files referenced from HTML are
  transpiled with Sucrase and injected into the preview.
- **Export** — download the whole project as a ZIP (plus a README) or download
  the active file on its own.
- **Persistence** — projects and editor preferences are stored in the browser
  and survive reloads.
- **Dark / light theme** — powered by `next-themes`, including matching Monaco
  themes.

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run lint   # ESLint (includes React Compiler rules)
npm run build  # production build + type check
npm start      # serve the production build
```

## How it works

| Area | Implementation |
| --- | --- |
| Projects | `src/hooks/use-projects.tsx` — a context provider backed by `localStorage` with debounced writes |
| Templates | `src/lib/templates.ts` — starter, landing page and TypeScript task app |
| Preview | `src/lib/preview.ts` — inlines stylesheets, compiles TypeScript, injects scripts and an error overlay |
| Cross-tab sync | `src/lib/storage.ts` — `BroadcastChannel` plus a `useSyncExternalStore` adapter |
| Editor | `@monaco-editor/react`, loaded from CDN, with custom themes in `src/components/editor/code-editor.tsx` |
| Export | `src/lib/download.ts` — JSZip for full projects, blob downloads for single files |

### Routes

- `/` — project dashboard
- `/project/[id]` — the workspace
- `/preview/[id]` — full-page live preview

## Project structure

```
src/
├── app/                  # routes, layout, global theme tokens
├── components/
│   ├── dashboard/        # dashboard, project cards, new-project dialog
│   ├── editor/           # workspace, explorer, tabs, Monaco, preview, settings
│   ├── preview/          # standalone preview route UI
│   └── ui/               # shadcn/ui primitives
├── hooks/                # projects store, editor settings
└── lib/                  # types, templates, preview compiler, storage, downloads
```

## Notes and limitations

- Projects are scoped to the browser profile that created them. Clearing site
  data removes them, and they are not synced between devices.
- TypeScript is transpiled, not type-checked, inside the preview. Exported
  projects with `.ts` files need to be transpiled before running locally (the
  generated README in the ZIP explains this).
- The preview iframe is sandboxed with `allow-scripts allow-same-origin`, which
  is required for `srcDoc` previews that touch storage/DOM APIs.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS v4 ·
shadcn/ui (Radix) · Monaco Editor · next-themes · Sucrase · JSZip · Lucide icons
