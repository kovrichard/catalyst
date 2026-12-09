import { ChevronDown } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { display } from "@/lib/fonts";
import { REPO_URL } from "@/lib/repo";
import { cn } from "@/lib/utils";
import { CommandLine } from "./command-line";
import { mono } from "./fonts";

export function Hero() {
  return (
    <div className="relative flex h-full w-full animate-hero-zoom items-center justify-center will-change-[transform,opacity]">
      <div className="container flex animate-hero-reveal flex-col items-center gap-8 text-center will-change-[transform,opacity]">
        <p
          className={cn(
            mono.className,
            "text-balance text-muted-foreground text-xs uppercase tracking-[0.2em]"
          )}
        >
          The Next.js starter for building with AI
        </p>

        <h1
          className={cn(
            display.className,
            "max-w-3xl text-balance font-bold text-[clamp(2rem,8.2vw,3.75rem)] leading-[1.05] tracking-tight lg:text-7xl"
          )}
        >
          Build your product.
          <br />
          <span className="text-brand">Not your setup.</span>
        </h1>

        <p className="max-w-xl text-balance text-lg text-muted-foreground">
          Catalyst is a Next.js starter kit for building with AI coding agents. Every
          starter kit hands you auth and payments. This one also hands your agent the
          rules that keep them intact.
        </p>

        <div className="flex max-w-full flex-col items-center gap-4 sm:flex-row">
          <Button asChild size="lg">
            <Link href={REPO_URL}>Clone the repo</Link>
          </Button>
          <CommandLine command={`git clone ${REPO_URL}.git`} copyable />
        </div>
      </div>

      <Link
        href="#review-loop"
        aria-label="Skip past the intro"
        className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-hero-caret text-muted-foreground transition-colors hover:text-foreground"
      >
        <ChevronDown className="size-6 motion-safe:animate-bounce" />
      </Link>
    </div>
  );
}
