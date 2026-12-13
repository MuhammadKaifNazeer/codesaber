/**
 * Slugs are the public path of a published project: `/[slug]`.
 *
 * They are intentionally stricter than usernames so URLs stay readable and
 * cannot collide with application routes.
 */
export const SLUG_MIN_LENGTH = 3;
export const SLUG_MAX_LENGTH = 40;

const SLUG_PATTERN = /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/;

/**
 * Top-level routes and asset paths that must never be claimed by a published
 * project, otherwise a published site could shadow part of the app.
 */
export const RESERVED_SLUGS = new Set([
  "api",
  "auth",
  "brand",
  "community",
  "dashboard",
  "favicon.ico",
  "icon.png",
  "apple-icon.png",
  "manifest.webmanifest",
  "onboarding",
  "preview",
  "project",
  "robots.txt",
  "sitemap.xml",
  "u",
  "_next",
]);

export function normalizeSlug(raw: string): string {
  return raw.trim().toLowerCase();
}

/** Returns a human-readable error, or null when the slug is valid. */
export function validateSlug(raw: string): string | null {
  const slug = normalizeSlug(raw);

  if (!slug) return "Choose a URL for your project.";
  if (slug.length < SLUG_MIN_LENGTH) {
    return `Use at least ${SLUG_MIN_LENGTH} characters.`;
  }
  if (slug.length > SLUG_MAX_LENGTH) {
    return `Use ${SLUG_MAX_LENGTH} characters or fewer.`;
  }
  if (!SLUG_PATTERN.test(slug)) {
    return "Use lowercase letters, numbers, and hyphens (must start and end with a letter or number).";
  }
  if (RESERVED_SLUGS.has(slug)) {
    return "That URL is reserved by CodeSaber. Try another one.";
  }
  return null;
}

/** Suggests a valid slug from a project name. */
export function slugifyProjectName(name: string): string {
  const slug = name
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/-+$/g, "");

  if (slug.length >= SLUG_MIN_LENGTH) return slug;
  return `${slug || "project"}-site`.slice(0, SLUG_MAX_LENGTH);
}
