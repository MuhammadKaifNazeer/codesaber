import { NextResponse } from "next/server";

import { auth } from "@/auth";
import {
  getUserByUsername,
  listProfileProjects,
} from "@/lib/social";

export async function GET(
  _request: Request,
  context: { params: Promise<{ username: string }> },
) {
  const session = await auth();
  const viewerId = session?.user?.id ?? null;
  const { username } = await context.params;

  const user = await getUserByUsername(username.toLowerCase());
  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const projects = await listProfileProjects(user.id, viewerId);
  const isOwner = viewerId === user.id;
  const publicProjects = projects.filter(
    (project) => project.visibility === "public",
  );

  return NextResponse.json({
    user,
    projects,
    isOwner,
    stats: {
      projects: projects.length,
      publicProjects: isOwner ? publicProjects.length : projects.length,
      stars: projects.reduce((total, project) => total + project.starCount, 0),
      forks: projects.reduce((total, project) => total + project.forkCount, 0),
    },
  });
}
