import { eq } from "drizzle-orm";

import { db } from "@/db";
import { projects } from "@/db/schema";
import { buildPreviewHtml } from "@/lib/preview";
import { publishedSnapshot } from "@/lib/projects-db";

/**
 * Public live site for a published project.
 *
 * This route intentionally has no app shell, editor chrome or watermark: it
 * returns the snapshot captured at publish time so visitors see exactly what
 * the owner shipped.
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;

  const [row] = await db
    .select()
    .from(projects)
    .where(eq(projects.publishedSlug, slug))
    .limit(1);

  if (!row) {
    return notFoundResponse();
  }

  const snapshot = publishedSnapshot(row);
  if (!snapshot) {
    return notFoundResponse();
  }

  return new Response(buildPreviewHtml(snapshot, { errorOverlay: false }), {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
    },
  });
}

function notFoundResponse(): Response {
  return new Response(
    `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Site not found — CodeSaber</title>
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0; min-height: 100vh; display: grid; place-items: center;
        padding: 24px; background: #0b0b0f; color: #e4e4e7;
        font-family: ui-sans-serif, system-ui, -apple-system, sans-serif;
      }
      .card {
        max-width: 420px; padding: 40px; text-align: center;
        border: 1px solid rgba(148,163,184,.2); border-radius: 20px;
        background: rgba(17,17,23,.8);
      }
      h1 { margin: 0 0 10px; font-size: 22px; letter-spacing: -0.02em; }
      p { margin: 0; color: #9ca3af; font-size: 14px; line-height: 1.7; }
      a { display: inline-block; margin-top: 22px; color: #34d399; text-decoration: none; font-size: 14px; }
    </style>
  </head>
  <body>
    <div class="card">
      <h1>Site not found</h1>
      <p>This published URL is free or the project was taken offline.</p>
      <a href="/">Built with CodeSaber →</a>
    </div>
  </body>
</html>`,
    {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    },
  );
}
