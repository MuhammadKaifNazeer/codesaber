import { and, eq, ne, sql } from "drizzle-orm";
import { NextResponse } from "next/server";

import { auth } from "@/auth";
import { db } from "@/db";
import { users } from "@/db/schema";
import {
  normalizeUsername,
  validateUsernameFormat,
} from "@/lib/auth-helpers";

function isUniqueViolation(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  const code = (error as { code?: unknown }).code;
  if (code === "23505") return true;
  const cause = (error as { cause?: unknown }).cause;
  return isUniqueViolation(cause);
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
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 },
    );
  }

  const rawUsername =
    body && typeof body === "object" && "username" in body
      ? (body as { username: unknown }).username
      : null;

  if (typeof rawUsername !== "string") {
    return NextResponse.json(
      { error: "Please enter a username." },
      { status: 400 },
    );
  }

  const validationError = validateUsernameFormat(rawUsername);
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 });
  }

  const username = normalizeUsername(rawUsername);

  try {
    const existing = await db
      .select({ id: users.id })
      .from(users)
      .where(
        and(
          sql`lower(${users.username}) = ${username}`,
          ne(users.id, session.user.id),
        ),
      )
      .limit(1);

    if (existing.length > 0) {
      return NextResponse.json(
        { error: "This username is already taken." },
        { status: 409 },
      );
    }

    await db
      .update(users)
      .set({ username, updatedAt: new Date() })
      .where(eq(users.id, session.user.id));

    return NextResponse.json({ username });
  } catch (error) {
    if (isUniqueViolation(error)) {
      return NextResponse.json(
        { error: "This username is already taken." },
        { status: 409 },
      );
    }
    console.error("Failed to save username", error);
    return NextResponse.json(
      { error: "Could not save username. Please try again." },
      { status: 500 },
    );
  }
}
