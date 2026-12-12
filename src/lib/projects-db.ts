import { FILE_LANGUAGES, type Project, type ProjectFile } from "@/lib/types";
import type { projects } from "@/db/schema";

type ProjectRow = typeof projects.$inferSelect;

const VALID_LANGUAGES = new Set<string>(FILE_LANGUAGES);

export function toProject(row: ProjectRow): Project {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    files: Array.isArray(row.files) ? row.files : [],
    entryFileId: row.entryFileId ?? null,
    createdAt: row.createdAt.getTime(),
    updatedAt: row.updatedAt.getTime(),
  };
}

export function sanitizeProjectFiles(input: unknown): ProjectFile[] | null {
  if (!Array.isArray(input)) return null;
  const files: ProjectFile[] = [];

  for (const entry of input) {
    if (!entry || typeof entry !== "object") return null;
    const item = entry as Partial<ProjectFile>;
    if (
      typeof item.id !== "string" ||
      typeof item.name !== "string" ||
      typeof item.content !== "string" ||
      typeof item.language !== "string" ||
      !VALID_LANGUAGES.has(item.language)
    ) {
      return null;
    }
    files.push({
      id: item.id,
      name: item.name,
      language: item.language,
      content: item.content,
    });
  }

  return files;
}
