import { LANGUAGE_META, type FileLanguage } from "@/lib/types";
import { cn } from "@/lib/utils";

const BADGES: Record<FileLanguage, { label: string; className: string }> = {
  html: { label: "<>", className: "text-orange-500" },
  css: { label: "#", className: "text-sky-500" },
  javascript: { label: "JS", className: "text-yellow-500" },
  typescript: { label: "TS", className: "text-blue-500" },
  json: { label: "{}", className: "text-amber-500" },
  markdown: { label: "M", className: "text-violet-500" },
  svg: { label: "◇", className: "text-pink-500" },
  text: { label: "≡", className: "text-muted-foreground" },
};

export function FileIcon({
  language,
  className,
}: {
  language: FileLanguage;
  className?: string;
}) {
  const badge = BADGES[language];
  return (
    <span
      className={cn(
        "inline-flex w-4 shrink-0 select-none items-center justify-center font-mono text-[9px] font-bold leading-none tracking-tighter",
        badge.className,
        className,
      )}
      title={LANGUAGE_META[language].label}
      aria-hidden="true"
    >
      {badge.label}
    </span>
  );
}
