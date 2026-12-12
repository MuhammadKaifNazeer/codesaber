/** Ensure post-auth redirects stay on this origin. */
export function sanitizeCallbackUrl(
  raw: string | string[] | undefined | null,
  fallback = "/dashboard",
): string {
  const value = Array.isArray(raw) ? raw[0] : raw;
  if (!value || typeof value !== "string") return fallback;
  if (!value.startsWith("/") || value.startsWith("//")) return fallback;
  if (value.startsWith("/auth")) return fallback;
  return value;
}

export const USERNAME_PATTERN = /^[a-z0-9](?:[a-z0-9_-]{1,22}[a-z0-9])?$/;

export function normalizeUsername(raw: string): string {
  return raw.trim().toLowerCase();
}

export function validateUsernameFormat(raw: string): string | null {
  const normalized = normalizeUsername(raw);
  if (normalized.length < 3) {
    return "Username must be at least 3 characters long.";
  }
  if (normalized.length > 24) {
    return "Username must be 24 characters or fewer.";
  }
  if (!USERNAME_PATTERN.test(normalized)) {
    return "Use lowercase letters, numbers, hyphens, or underscores (must start and end with a letter or number).";
  }
  return null;
}
