import { redirect } from "next/navigation";

import { auth } from "@/auth";

/**
 * The dashboard lives on the signed-in user's profile: `/u/[username]`.
 * This route stays as a stable entry point for old links and bookmarks.
 */
export const instant = false;

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ new?: string }>;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/auth?callbackUrl=%2Fdashboard");
  }

  if (!session.user.username) {
    redirect("/onboarding/username?callbackUrl=%2Fdashboard");
  }

  const { new: openNew } = await searchParams;
  const query = openNew ? "?new=1" : "";
  redirect(`/u/${session.user.username}${query}`);
}
