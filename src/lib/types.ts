export const FILE_LANGUAGES = [
  "html",
  "css",
  "javascript",
  "typescript",
  "json",
  "markdown",
  "svg",
  "text",
] as const;

export type FileLanguage = (typeof FILE_LANGUAGES)[number];

export interface ProjectFile {
  id: string;
  name: string;
  language: FileLanguage;
  content: string;
}

export type ProjectVisibility = "private" | "public";

export interface Project {
  id: string;
  name: string;
  description: string;
  files: ProjectFile[];
  /** Preferred HTML file used to render the live preview. */
  entryFileId: string | null;
  /** Private projects are visible only to their owner. */
  visibility: ProjectVisibility;
  /** Live site slug, or null when the project has never been published. */
  publishedSlug: string | null;
  /** Snapshot name shown on the published site. */
  publishedName: string | null;
  /** When the published snapshot was last refreshed, or null. */
  publishedAt: number | null;
  /** Source project id when this project was created by forking. */
  forkedFromId: string | null;
  createdAt: number;
  updatedAt: number;
}

/** Minimal owner info attached to projects shown in public surfaces. */
export interface ProjectOwner {
  id: string;
  username: string | null;
  name: string | null;
  image: string | null;
}

/** A project plus the community metadata rendered on cards and detail pages. */
export interface ProjectWithMeta extends Project {
  owner: ProjectOwner | null;
  starCount: number;
  forkCount: number;
  starred: boolean;
}

export type ProjectTemplateId = "blank" | "landing" | "todo";

export const LANGUAGE_META: Record<
  FileLanguage,
  { label: string; monaco: string; color: string; badge: string }
> = {
  html: {
    label: "HTML",
    monaco: "html",
    color: "text-orange-500",
    badge: "bg-orange-500/10 text-orange-600 dark:text-orange-400",
  },
  css: {
    label: "CSS",
    monaco: "css",
    color: "text-sky-500",
    badge: "bg-sky-500/10 text-sky-600 dark:text-sky-400",
  },
  javascript: {
    label: "JavaScript",
    monaco: "javascript",
    color: "text-yellow-500",
    badge: "bg-yellow-500/10 text-yellow-700 dark:text-yellow-400",
  },
  typescript: {
    label: "TypeScript",
    monaco: "typescript",
    color: "text-blue-500",
    badge: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
  },
  json: {
    label: "JSON",
    monaco: "json",
    color: "text-amber-500",
    badge: "bg-amber-500/10 text-amber-600 dark:text-amber-400",
  },
  markdown: {
    label: "Markdown",
    monaco: "markdown",
    color: "text-teal-600",
    badge: "bg-teal-500/10 text-teal-600 dark:text-teal-400",
  },
  svg: {
    label: "SVG",
    monaco: "xml",
    color: "text-pink-500",
    badge: "bg-pink-500/10 text-pink-600 dark:text-pink-400",
  },
  text: {
    label: "Text",
    monaco: "plaintext",
    color: "text-muted-foreground",
    badge: "bg-muted text-muted-foreground",
  },
};

const EXTENSION_TO_LANGUAGE: Record<string, FileLanguage> = {
  html: "html",
  htm: "html",
  css: "css",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  jsx: "javascript",
  ts: "typescript",
  mts: "typescript",
  tsx: "typescript",
  json: "json",
  md: "markdown",
  markdown: "markdown",
  svg: "svg",
  txt: "text",
};

export function getExtension(name: string): string {
  const parts = name.toLowerCase().split(".");
  return parts.length > 1 ? parts.pop()! : "";
}

/** Strip a trailing extension when it is one CodeSaber recognises. */
export function stripKnownExtension(name: string): string {
  const trimmed = name.trim();
  const extension = getExtension(trimmed);
  if (!extension || !EXTENSION_TO_LANGUAGE[extension]) return trimmed;
  return trimmed.slice(0, -(extension.length + 1));
}

export interface FileTypeOption {
  language: FileLanguage;
  label: string;
  extension: string;
  description: string;
}

/** Every file type a project can contain, in the order shown in the dialog. */
export const FILE_TYPES: FileTypeOption[] = [
  {
    language: "html",
    label: "HTML",
    extension: "html",
    description: "Page structure and markup",
  },
  {
    language: "css",
    label: "CSS",
    extension: "css",
    description: "Styles, layout and animation",
  },
  {
    language: "javascript",
    label: "JavaScript",
    extension: "js",
    description: "Browser scripts and logic",
  },
  {
    language: "typescript",
    label: "TypeScript",
    extension: "ts",
    description: "Typed scripts, compiled live",
  },
  {
    language: "json",
    label: "JSON",
    extension: "json",
    description: "Structured data",
  },
  {
    language: "markdown",
    label: "Markdown",
    extension: "md",
    description: "Docs, notes and READMEs",
  },
  {
    language: "svg",
    label: "SVG",
    extension: "svg",
    description: "Vector graphics and icons",
  },
  {
    language: "text",
    label: "Text",
    extension: "txt",
    description: "Plain unformatted text",
  },
];

export function detectLanguage(name: string): FileLanguage {
  return EXTENSION_TO_LANGUAGE[getExtension(name)] ?? "text";
}

export function isValidFileName(name: string): boolean {
  return /^[a-zA-Z0-9][a-zA-Z0-9._ -]*$/.test(name.trim());
}

export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}
