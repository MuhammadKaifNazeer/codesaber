import type { FileLanguage, Project, ProjectFile } from "@/lib/types";
import { getExtension } from "@/lib/types";

const MIME_TYPES: Record<FileLanguage, string> = {
  html: "text/html;charset=utf-8",
  css: "text/css;charset=utf-8",
  javascript: "text/javascript;charset=utf-8",
  typescript: "text/plain;charset=utf-8",
  json: "application/json;charset=utf-8",
  markdown: "text/markdown;charset=utf-8",
  svg: "image/svg+xml;charset=utf-8",
  text: "text/plain;charset=utf-8",
};

export function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "project"
  );
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  // Give the browser a tick to start the download before revoking.
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function downloadFile(file: ProjectFile): void {
  const blob = new Blob([file.content], {
    type: MIME_TYPES[file.language] ?? "text/plain;charset=utf-8",
  });
  downloadBlob(blob, file.name);
}

export async function downloadProjectZip(project: Project): Promise<void> {
  const { default: JSZip } = await import("jszip");
  const zip = new JSZip();

  for (const file of project.files) {
    zip.file(file.name, file.content);
  }

  const hasTypeScript = project.files.some(
    (file) => file.language === "typescript",
  );

  zip.file(
    "README.md",
    [
      `# ${project.name}`,
      "",
      "Exported from CodeForge.",
      "",
      "## Files",
      ...project.files.map((file) => `- \`${file.name}\``),
      "",
      hasTypeScript
        ? "> This project contains TypeScript. The live preview compiles it in the browser, but to run it locally you will need to transpile the `.ts` files to JavaScript (for example with `tsc` or `esbuild`)."
        : "> Open `index.html` in a browser to run this project.",
      "",
    ].join("\n"),
  );

  const blob = await zip.generateAsync({ type: "blob" });
  downloadBlob(blob, `${slugify(project.name)}.zip`);
}

export function fileExtensionLabel(name: string): string {
  return getExtension(name).toUpperCase() || "FILE";
}
