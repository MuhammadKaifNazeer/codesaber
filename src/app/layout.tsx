import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { AuthProvider } from "@/components/auth/auth-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ProjectsProvider } from "@/hooks/use-projects";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "CodeSaber — Code in the browser, see it live",
  description:
    "CodeSaber is an open source, zero-setup, VS Code-style browser IDE and social developer platform for building, previewing, forking, and sharing multi-file web projects.",
  applicationName: "CodeSaber",
  authors: [{ name: "Muhammad Kaif Nazeer" }],
  keywords: [
    "code editor",
    "online IDE",
    "Monaco",
    "live preview",
    "Next.js",
    "open source",
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <TooltipProvider delayDuration={300}>
            <AuthProvider>
              <ProjectsProvider>{children}</ProjectsProvider>
            </AuthProvider>
          </TooltipProvider>
          <Toaster position="bottom-right" richColors closeButton />
        </ThemeProvider>
      </body>
    </html>
  );
}
