import type { Metadata } from "next";

import { Dashboard } from "@/components/dashboard/dashboard";

export const metadata: Metadata = {
  title: "Dashboard — CodeSaber",
  description: "Create and manage your browser-based coding projects.",
};

export default function DashboardPage() {
  return <Dashboard />;
}
