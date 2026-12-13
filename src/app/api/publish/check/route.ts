import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

import { db } from "@/db";
import { projects } from "@/db/schema";
import { normalizeSlug, validateSlug } from "@/lib/slug";

/** Checks whether a published-site slug is free. */
export async function GET(request: Request) {
  const slug = normalizeSlug(
    new URL(request.url).searchParams.get("slug") ?? "",
  );
  const validationError = validateSlug(slug);

  if (validationError) {
    return NextResponse.json({
      slug,
      available: false,
      reason: validationError,
    });
  }

  const [conflict] = await db
    .select({ id: projects.id })
    .from(projects)
    .where(eq(projects.publishedSlug, slug))
    .limit(1);

  return NextResponse.json({
    slug,
    available: !conflict,
    reason: conflict ? "That URL is already taken. Try another one." : null,
  });
}
