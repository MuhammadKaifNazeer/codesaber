import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { listCommunityProjects } from "@/lib/social";

export async function GET() {
  const session = await auth();
  const projects = await listCommunityProjects(session?.user?.id ?? null);
  return NextResponse.json({ projects });
}
