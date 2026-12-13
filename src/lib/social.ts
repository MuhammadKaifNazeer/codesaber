import { and, desc, eq, inArray, sql } from "drizzle-orm";

import { db } from "@/db";
import { projects, stars, users } from "@/db/schema";
import { toProject } from "@/lib/projects-db";
import type { ProjectOwner, ProjectWithMeta } from "@/lib/types";

type ProjectRow = typeof projects.$inferSelect;

export interface ProfileSummary {
  id: string;
  username: string | null;
  name: string | null;
  image: string | null;
  bio: string | null;
  createdAt: number;
}

const ownerColumns = {
  id: users.id,
  username: users.username,
  name: users.name,
  image: users.image,
};

function toOwner(row: {
  id: string;
  username: string | null;
  name: string | null;
  image: string | null;
} | null): ProjectOwner | null {
  return row ?? null;
}

async function getStarCounts(projectIds: string[]): Promise<Map<string, number>> {
  if (projectIds.length === 0) return new Map();

  const rows = await db
    .select({
      projectId: stars.projectId,
      count: sql<number>`count(*)::int`,
    })
    .from(stars)
    .where(inArray(stars.projectId, projectIds))
    .groupBy(stars.projectId);

  return new Map(rows.map((row) => [row.projectId, Number(row.count)]));
}

async function getForkCounts(projectIds: string[]): Promise<Map<string, number>> {
  if (projectIds.length === 0) return new Map();

  const rows = await db
    .select({
      projectId: projects.forkedFromId,
      count: sql<number>`count(*)::int`,
    })
    .from(projects)
    .where(inArray(projects.forkedFromId, projectIds))
    .groupBy(projects.forkedFromId);

  return new Map(
    rows
      .filter(
        (row): row is { projectId: string; count: number } =>
          typeof row.projectId === "string",
      )
      .map((row) => [row.projectId, Number(row.count)]),
  );
}

async function getStarredIds(
  viewerId: string | null,
  projectIds: string[],
): Promise<Set<string>> {
  if (!viewerId || projectIds.length === 0) return new Set();

  const rows = await db
    .select({ projectId: stars.projectId })
    .from(stars)
    .where(and(eq(stars.userId, viewerId), inArray(stars.projectId, projectIds)));

  return new Set(rows.map((row) => row.projectId));
}

/**
 * Adds owner info, star/fork counts and the viewer's star state to raw
 * project rows in a fixed number of queries (independent of list size).
 */
async function hydrate(
  rows: Array<{ project: ProjectRow; owner: ProjectOwner | null }>,
  viewerId: string | null,
): Promise<ProjectWithMeta[]> {
  const ids = rows.map((row) => row.project.id);
  const [starCounts, forkCounts, starredIds] = await Promise.all([
    getStarCounts(ids),
    getForkCounts(ids),
    getStarredIds(viewerId, ids),
  ]);

  return rows.map((row) => ({
    ...toProject(row.project),
    owner: toOwner(row.owner),
    starCount: starCounts.get(row.project.id) ?? 0,
    forkCount: forkCounts.get(row.project.id) ?? 0,
    starred: starredIds.has(row.project.id),
  }));
}

export async function listCommunityProjects(
  viewerId: string | null,
): Promise<ProjectWithMeta[]> {
  const rows = await db
    .select({ project: projects, owner: ownerColumns })
    .from(projects)
    .leftJoin(users, eq(projects.userId, users.id))
    .where(eq(projects.visibility, "public"))
    .orderBy(desc(projects.updatedAt));

  return hydrate(rows, viewerId);
}

export async function getProjectWithMeta(
  projectId: string,
  viewerId: string | null,
): Promise<ProjectWithMeta | null> {
  const [row] = await db
    .select({ project: projects, owner: ownerColumns })
    .from(projects)
    .leftJoin(users, eq(projects.userId, users.id))
    .where(eq(projects.id, projectId))
    .limit(1);

  if (!row) return null;

  const isOwner = Boolean(viewerId && row.project.userId === viewerId);
  if (row.project.visibility !== "public" && !isOwner) return null;

  const [project] = await hydrate([row], viewerId);
  return project ?? null;
}

export async function getProjectStats(
  projectId: string,
  viewerId: string | null,
): Promise<{ starCount: number; forkCount: number; starred: boolean }> {
  const [starCounts, forkCounts, starredIds] = await Promise.all([
    getStarCounts([projectId]),
    getForkCounts([projectId]),
    getStarredIds(viewerId, [projectId]),
  ]);

  return {
    starCount: starCounts.get(projectId) ?? 0,
    forkCount: forkCounts.get(projectId) ?? 0,
    starred: starredIds.has(projectId),
  };
}

export async function getUserByUsername(
  username: string,
): Promise<ProfileSummary | null> {
  const [row] = await db
    .select({
      id: users.id,
      username: users.username,
      name: users.name,
      image: users.image,
      bio: users.bio,
      createdAt: users.createdAt,
    })
    .from(users)
    .where(eq(users.username, username))
    .limit(1);

  if (!row) return null;

  return {
    id: row.id,
    username: row.username,
    name: row.name,
    image: row.image,
    bio: row.bio ?? null,
    createdAt: row.createdAt.getTime(),
  };
}

export async function listProfileProjects(
  userId: string,
  viewerId: string | null,
): Promise<ProjectWithMeta[]> {
  const where =
    viewerId === userId
      ? eq(projects.userId, userId)
      : and(eq(projects.userId, userId), eq(projects.visibility, "public"));

  const rows = await db
    .select({ project: projects, owner: ownerColumns })
    .from(projects)
    .leftJoin(users, eq(projects.userId, users.id))
    .where(where)
    .orderBy(desc(projects.updatedAt));

  return hydrate(rows, viewerId);
}
