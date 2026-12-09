import type { ReactNode } from "react";
import { mono } from "@/components/landing/content/fonts";
import { cn } from "@/lib/utils";

export function InlineCode({ children }: { children: ReactNode }) {
  return (
    <code className={cn(mono.className, "text-base text-foreground/85")}>{children}</code>
  );
}
