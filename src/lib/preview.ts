import { transform } from "sucrase";

import type { Project, ProjectFile } from "@/lib/types";

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function escapeClosingTag(value: string, tag: string): string {
  return value.replace(new RegExp(`</${tag}`, "gi"), `<\\/${tag}`);
}

function runtimeErrorScript(title: string, message: string): string {
  const safeTitle = JSON.stringify(title);
  const safeMessage = JSON.stringify(message);

  return `<script>(function(){try{var title=${safeTitle};var message=${safeMessage};var pre=document.createElement("pre");pre.textContent="⚠ "+title+"\\n\\n"+message;pre.style.cssText="margin:0;padding:16px 20px;border-top:2px solid #ef4444;background:#1a0d10;color:#fecaca;font:12px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;white-space:pre-wrap;";document.documentElement.appendChild(pre);}catch(error){console.error(title,message);}})();</script>`;
}

function errorOverlayScript(): string {
  return `<script>(function(){
  function show(message) {
    try {
      var existing = document.getElementById("__codesaber_runtime_error__");
      if (!existing) {
        existing = document.createElement("div");
        existing.id = "__codesaber_runtime_error__";
        existing.style.cssText = "position:fixed;left:16px;right:16px;bottom:16px;z-index:2147483647;padding:12px 16px;border-radius:12px;border:1px solid rgba(239,68,68,.45);background:rgba(24,10,14,.96);color:#fecaca;font:12px/1.6 ui-monospace,SFMono-Regular,Menlo,monospace;box-shadow:0 16px 48px rgba(0,0,0,.45);white-space:pre-wrap;";
        document.documentElement.appendChild(existing);
      }
      existing.textContent = "Runtime error — " + message;
    } catch (_) {}
  }
  window.addEventListener("error", function (event) {
    show(event.message + (event.lineno ? " (line " + event.lineno + ")" : ""));
  });
  window.addEventListener("unhandledrejection", function (event) {
    show(String(event.reason));
  });
})();</script>`;
}

function noEntryPage(projectName: string): string {
  return `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${projectName}</title>
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        min-height: 100vh;
        display: grid;
        place-items: center;
        padding: 24px;
        font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
        background: radial-gradient(circle at 50% 0%, #1e1b4b 0%, #0b0b0f 55%, #050507 100%);
        color: #e4e4e7;
      }
      .empty {
        max-width: 460px;
        padding: 40px;
        text-align: center;
        border: 1px dashed rgba(148, 163, 184, 0.25);
        border-radius: 20px;
        background: rgba(15, 15, 22, 0.6);
      }
      .icon { font-size: 34px; margin-bottom: 16px; }
      h1 { margin: 0 0 10px; font-size: 22px; letter-spacing: -0.02em; }
      p { margin: 0; color: #9ca3af; font-size: 14px; line-height: 1.7; }
    </style>
  </head>
  <body>
    <div class="empty">
      <div class="icon">📄</div>
      <h1>No HTML entry file</h1>
      <p>Create an <strong>index.html</strong> file in the explorer to see your live preview here.</p>
    </div>
  </body>
</html>`;
}

/**
 * Builds a single self-contained HTML document from the virtual project.
 * Stylesheets are inlined as <style>, scripts (including TypeScript) are
 * compiled and inlined as <script>, so the result can be rendered in an
 * iframe or opened in a standalone tab.
 */
export function buildPreviewHtml(
  project: Project,
  options: { errorOverlay?: boolean } = {},
): string {
  const { errorOverlay = true } = options;
  const htmlFiles = project.files.filter((file) => file.language === "html");
  const entry =
    htmlFiles.find((file) => file.id === project.entryFileId) ??
    htmlFiles.find((file) => file.name.toLowerCase() === "index.html") ??
    htmlFiles[0];

  if (!entry) {
    return noEntryPage(project.name);
  }

  let html = entry.content;
  const used = new Set<string>();
  const cssFiles = project.files.filter((file) => file.language === "css");
  const scriptFiles = project.files.filter(
    (file) => file.language === "javascript" || file.language === "typescript",
  );

  for (const file of cssFiles) {
    const pattern = new RegExp(
      `<link\\b[^>]*href\\s*=\\s*["'](?:\\.\\/|\\/)?${escapeRegExp(file.name)}["'][^>]*>`,
      "gi",
    );
    if (pattern.test(html)) {
      used.add(file.id);
      html = html.replace(
        pattern,
        `<style data-codesaber-file="${file.name}">\n${escapeClosingTag(file.content, "style")}\n</style>`,
      );
    }
  }

  for (const file of scriptFiles) {
    const code = compileScript(file);
    const isModule = /(^|\n)\s*(import|export)\s/.test(code);
    const pattern = new RegExp(
      `<script\\b[^>]*src\\s*=\\s*["'](?:\\.\\/|\\/)?${escapeRegExp(file.name)}["'][^>]*>\\s*</script>`,
      "gi",
    );
    if (pattern.test(html)) {
      used.add(file.id);
      html = html.replace(
        pattern,
        `<script${isModule ? ' type="module"' : ""} data-codesaber-file="${file.name}">\n${escapeClosingTag(code, "script")}\n</script>`,
      );
    }
  }

  // Files that aren't referenced from the entry document are still injected,
  // which makes adding a stylesheet or script feel instant.
  const extraStyles = cssFiles
    .filter((file) => !used.has(file.id))
    .map(
      (file) =>
        `<style data-codesaber-file="${file.name}">\n${escapeClosingTag(file.content, "style")}\n</style>`,
    )
    .join("\n");

  if (extraStyles) {
    html = html.includes("</head>")
      ? html.replace("</head>", `${extraStyles}\n</head>`)
      : `${extraStyles}\n${html}`;
  }

  const extraScripts = scriptFiles
    .filter((file) => !used.has(file.id))
    .map((file) => {
      const code = compileScript(file);
      const isModule = /(^|\n)\s*(import|export)\s/.test(code);
      return `<script${isModule ? ' type="module"' : ""} data-codesaber-file="${file.name}">\n${escapeClosingTag(code, "script")}\n</script>`;
    })
    .join("\n");

  if (extraScripts) {
    html = html.includes("</body>")
      ? html.replace("</body>", `${extraScripts}\n</body>`)
      : `${html}\n${extraScripts}`;
  }

  return errorOverlay ? injectErrorOverlay(html) : html;
}

function compileScript(file: ProjectFile): string {
  if (file.language !== "typescript") {
    return file.content;
  }

  try {
    return transform(file.content, {
      transforms: ["typescript"],
      disableESTransforms: true,
    }).code;
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown TypeScript error";
    return runtimeErrorScript(
      `TypeScript failed to compile ${file.name}`,
      message,
    );
  }
}

function injectErrorOverlay(html: string): string {
  const overlay = errorOverlayScript();
  if (/<head[^>]*>/i.test(html)) {
    return html.replace(/<head([^>]*)>/i, `<head$1>\n${overlay}`);
  }
  if (/<html[^>]*>/i.test(html)) {
    return html.replace(/<html([^>]*)>/i, `<html$1>\n${overlay}`);
  }
  return `${overlay}\n${html}`;
}
