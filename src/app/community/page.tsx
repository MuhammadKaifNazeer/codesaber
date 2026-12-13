import type { Metadata } from "next";

import { CommunityBrowser } from "@/components/community/community-browser";

export const metadata: Metadata = {
  title: "Community — CodeSaber",
  description:
    "Browse public CodeSaber projects, preview them live, star favorites, and fork any project into your own workspace.",
};

export default function CommunityPage() {
  return <CommunityBrowser />;
}
