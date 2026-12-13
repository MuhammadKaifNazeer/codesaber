import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { toProject } from "@/lib/projects-db";
import { uid } from "@/lib/types";

/** Creates a private copy of a public project owned by the current user. */
export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const [source] = await db
    .select()
    .from(projects)
    .where(eq(projects.id, id))
    .limit(1);

  if (!source) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  if (source.visibility !== "public" && source.userId !== session.user.id) {
    return NextResponse.json({ error: "Project not found" }, { status: 404 });
  }

  const sourceEntry = source.files.find(
    (file) => file.id === source.entryFileId,
  );
  const files = source.files.map((file) => ({ ...file, id: uid() }));
  const entryFileId =
    files.find((file) => file.name === sourceEntry?.name)?.id ??
    files.find((file) => file.name.toLowerCase() === "index.html")?.id ??
    files.find((file) => file.language === "html")?.id ??
    null;

  const now = new Date();
  const forkName = `${source.name} fork`.slice(0, 80);

  const [inserted] = await db
    .insert(projects)
    .values({
      userId: session.user.id,
      name: forkName,
      description: source.description,
      files,
      entryFileId,
      visibility: "private",
      forkedFromId: source.id,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return NextResponse.json({ project: toProject(inserted) }, { status: 201 });
}
