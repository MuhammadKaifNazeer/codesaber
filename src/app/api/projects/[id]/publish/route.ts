import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { toProject } from "@/lib/projects-db";
import { normalizeSlug, validateSlug } from "@/lib/slug";

/**
 * Publishes the current project files as a snapshot at /[slug].
 * Calling it again with the same slug refreshes the live site.
 */
export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    body = {};
  }

  const payload =
    body && typeof body === "object" ? (body as Record<string, unknown>) : {};

  const { id } = await context.params;
  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const requested =
    typeof payload.slug === "string" ? payload.slug : (row.publishedSlug ?? "");
  const slug = normalizeSlug(requested);
  const validationError = validateSlug(slug);

  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const [conflict] = await db
    .select({ id: projects.id })
    .from(projects)
    .where(eq(projects.publishedSlug, slug))
    .limit(1);

  if (conflict && conflict.id !== id) {
    return NextResponse.json(
      { error: "That URL is already taken. Try another one." },
      { status: 409 },
    );
  }

  const now = new Date();
  const [updated] = await db
    .update(projects)
    .set({
      visibility: "public",
      publishedSlug: slug,
      publishedName: row.name,
      publishedFiles: row.files,
      publishedEntryFileId: row.entryFileId,
      publishedAt: now,
      updatedAt: now,
    })
    .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({
    project: toProject(updated),
    url: `/${slug}`,
  });
}
