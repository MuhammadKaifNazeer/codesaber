import { and, eq, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { db } from "@/db";
import { projects, stars } from "@/db/schema";

/** Toggles the current user's star on a project. */
export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const [project] = await db
    .select({ id: projects.id, userId: projects.userId, visibility: projects.visibility })
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);

  if (!project) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  if (project.visibility !== "public" && project.userId !== session.user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const [existing] = await db
    .select({ projectId: stars.projectId })
    .from(stars)
    .where(and(eq(stars.userId, session.user.id), eq(stars.projectId, id)))
    .limit(1);

  let starred: boolean;
  if (existing) {
    await db
      .delete(stars)
      .where(and(eq(stars.userId, session.user.id), eq(stars.projectId, id)));
    starred = false;
  } else {
    await db.insert(stars).values({
      userId: session.user.id,
      projectId: id,
    });
    starred = true;
  }

  const [countRow] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(stars)
    .where(eq(stars.projectId, id));

  return NextResponse.json({
    starred,
    starCount: Number(countRow?.count ?? 0),
  });
}
