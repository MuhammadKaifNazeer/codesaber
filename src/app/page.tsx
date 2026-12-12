import type { Metadata } from "next";

import { Landing } from "@/components/landing/landing";

export const metadata: Metadata = {
  title: "CodeSaber — Code in the browser, see it live",
  description:
    "CodeSaber is an open source, zero-setup, VS Code-style browser IDE and social developer platform for building, previewing, forking, and sharing multi-file web projects.",
};

export default function Home() {
  return <Landing />;
}
