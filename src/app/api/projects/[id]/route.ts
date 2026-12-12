import { and, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { sanitizeProjectFiles, toProject } from "@/lib/projects-db";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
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

  return NextResponse.json({ project: toProject(row) });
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

  const { id } = await context.params;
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
