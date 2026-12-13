import type { Metadata } from "next";

import { ProfileView } from "@/components/profile/profile-view";

export const instant = false;

export const metadata: Metadata = {
  title: "Profile — CodeSaber",
  description: "View a CodeSaber developer profile and their public projects.",
};

export default async function UserProfilePage({
  params,
}: {
  params: Promise<{ username: string }>;
}) {
  const { username } = await params;
  return <ProfileView username={username} />;
}
