import { eq } from "drizzle-orm";

import { auth } from "@/auth";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { buildPreviewHtml } from "@/lib/preview";
import { toProject } from "@/lib/projects-db";

/**
 * Renders the project's current files as a plain HTML document. Used by the
 * community detail preview and the full-page preview (no app chrome).
 */
export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  const viewerId = session?.user?.id ?? null;
  const { id } = await context.params;

  const [row] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);

  if (!row) {
    return notFoundResponse();
  }

  if (row.visibility !== "public" && row.userId !== viewerId) {
    return notFoundResponse();
  }

  const html = buildPreviewHtml(toProject(row));

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

function notFoundResponse(): Response {
  return new Response(
    `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Preview unavailable</title></head><body style="margin:0;min-height:100vh;display:grid;place-items:center;background:#0b0b0f;color:#e4e4e7;font-family:ui-sans-serif,system-ui,sans-serif"><p>This project is private or no longer exists.</p></body></html>`,
    {
      status: 404,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    },
  );
}
