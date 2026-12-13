import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { db } from "@/db";
import { projects } from "@/db/schema";
import { sanitizeProjectFiles, toProject } from "@/lib/projects-db";
import { createProject as createProjectFromTemplate } from "@/lib/templates";
import type { ProjectTemplateId, ProjectVisibility } from "@/lib/types";

const TEMPLATE_IDS = new Set<ProjectTemplateId>(["blank", "landing", "todo"]);

function parseVisibility(value: unknown): ProjectVisibility {
  return value === "public" ? "public" : "private";
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.userId, session.user.id))
    .orderBy(desc(projects.updatedAt));

  return NextResponse.json({ projects: rows.map(toProject) });
}

export async function POST(request: Request) {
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

  const payload =
    body && typeof body === "object" ? (body as Record<string, unknown>) : {};

  const rawName =
    typeof payload.name === "string" && payload.name.trim()
      ? payload.name.trim().slice(0, 80)
      : "Untitled project";

  const visibility = parseVisibility(payload.visibility);
  const customFiles = sanitizeProjectFiles(payload.files);

  let projectToInsert: {
    id?: string;
    name: string;
    description: string;
    files: ReturnType<typeof createProjectFromTemplate>["files"];
    entryFileId: string | null;
  };

  if (customFiles) {
    projectToInsert = {
      id: typeof payload.id === "string" ? payload.id : undefined,
      name: rawName,
      description:
        typeof payload.description === "string" ? payload.description : "",
      files: customFiles,
      entryFileId:
        typeof payload.entryFileId === "string" ? payload.entryFileId : null,
    };
  } else {
    const templateId: ProjectTemplateId =
      typeof payload.templateId === "string" &&
      TEMPLATE_IDS.has(payload.templateId as ProjectTemplateId)
        ? (payload.templateId as ProjectTemplateId)
        : "blank";
    const created = createProjectFromTemplate(rawName, templateId);
    projectToInsert = {
      id: typeof payload.id === "string" ? payload.id : created.id,
      name: created.name,
      description: created.description,
      files: created.files,
      entryFileId: created.entryFileId,
    };
  }

  const now = new Date();
  const [inserted] = await db
    .insert(projects)
    .values({
      ...(projectToInsert.id ? { id: projectToInsert.id } : {}),
      userId: session.user.id,
      name: projectToInsert.name,
      description: projectToInsert.description,
      files: projectToInsert.files,
      entryFileId: projectToInsert.entryFileId,
      visibility,
      createdAt: now,
      updatedAt: now,
    })
    .returning();

  return NextResponse.json({ project: toProject(inserted) }, { status: 201 });
}
