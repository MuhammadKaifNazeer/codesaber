import Image from "next/image";

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <div
      className={cn(
        "relative flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-lg shadow-sm ring-1 ring-black/5",
        className,
      )}
    >
      <Image
        src="/brand/codesaber-logo.png"
        alt=""
        width={64}
        height={64}
        sizes="64px"
        className="size-full object-cover"
      />
    </div>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark />
      <span className="text-[15px] font-semibold tracking-tight">
        Code<span className="text-primary">Saber</span>
      </span>
    </div>
  );
}
