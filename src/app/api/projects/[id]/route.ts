import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { sanitizeProjectFiles, toProject } from "@/lib/projects-db";
import { getProjectWithMeta } from "@/lib/social";
import { normalizeSlug, validateSlug } from "@/lib/slug";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  const viewerId = session?.user?.id ?? null;
  const { id } = await context.params;

  const project = await getProjectWithMeta(id, viewerId);
  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({
    project,
    meta: {
      owner: project.owner,
      starCount: project.starCount,
      forkCount: project.forkCount,
      starred: project.starred,
      isOwner: Boolean(viewerId && project.owner?.id === viewerId),
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  if (!body || typeof body !== "object") {
    return NextResponse.json({ error: "Invalid request body" }, { status: 400 });
  }

  const { id } = await context.params;
  const [row] = await db
    .select()
    .from(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const payload = body as Record<string, unknown>;
  const patch: Partial<typeof projects.$inferInsert> = {
    updatedAt: new Date(),
  };

  if (typeof payload.name === "string") {
    const trimmed = payload.name.trim().slice(0, 80);
    if (!trimmed) {
      return NextResponse.json(
        { error: "Project name cannot be empty" },
        { status: 400 },
      );
    }
    patch.name = trimmed;
  }

  if (typeof payload.description === "string") {
    patch.description = payload.description;
  }

  if (payload.entryFileId === null || typeof payload.entryFileId === "string") {
    patch.entryFileId = payload.entryFileId;
  }

  if (payload.files !== undefined) {
    const files = sanitizeProjectFiles(payload.files);
    if (!files) {
      return NextResponse.json(
        { error: "Invalid files payload" },
        { status: 400 },
      );
    }
    patch.files = files;
  }

  if (payload.visibility === "public" || payload.visibility === "private") {
    patch.visibility = payload.visibility;
    if (payload.visibility === "private") {
      // Making a project private takes the published site offline.
      patch.publishedSlug = null;
      patch.publishedName = null;
      patch.publishedFiles = null;
      patch.publishedEntryFileId = null;
      patch.publishedAt = null;
    }
  }

  if (typeof payload.publishedSlug === "string") {
    if (!row.publishedAt) {
      return NextResponse.json(
        { error: "Publish the project before changing its URL." },
        { status: 400 },
      );
    }

    const slug = normalizeSlug(payload.publishedSlug);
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

    patch.publishedSlug = slug;
  }

  const [updated] = await db
    .update(projects)
    .set(patch)
    .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)))
    .returning();

  if (!updated) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({ project: toProject(updated) });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const deleted = await db
    .delete(projects)
    .where(and(eq(projects.id, id), eq(projects.userId, session.user.id)))
    .returning({ id: projects.id });

  if (deleted.length === 0) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  return NextResponse.json({ ok: true });
}
