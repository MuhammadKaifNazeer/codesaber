import type { Metadata } from "next";

import { Landing } from "@/components/landing/landing";

export const metadata: Metadata = {
  title: "CodeSaber — Code in the browser, see it live",
  description:
    "An open-source, browser-based IDE with Monaco, live preview, split tabs and ZIP export. No account, no backend.",
};

export default function Home() {
  return <Landing />;
}
