import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { CutButton } from "@/components/cut-button";
import { REPO_URL } from "@/lib/repo";
import { cn } from "@/lib/utils";
import { CATALYST_PAGE_URL } from "./catalyst-page";
import { display, mono } from "./fonts";

export function Hero() {
  return (
    <section className="flex min-h-[calc(100svh-var(--spacing-header))] w-full items-center">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 -z-10 bg-[radial-gradient(60%_50%_at_80%_20%,color-mix(in_oklab,var(--product)_14%,transparent),transparent)]"
      />
      <div className="container relative flex flex-col items-start gap-6 py-16">
        <p
          className={cn(
            mono.className,
            "flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground text-xs uppercase tracking-[0.2em]"
          )}
        >
          <span className="inline-flex items-center gap-2 text-product">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-product" />
            <span>Live preview</span>
          </span>
          <span aria-hidden="true" className="hidden sm:inline">
            ·
          </span>
          <span className="text-balance">The Next.js starter for building with AI</span>
        </p>
        <h1
          className={cn(
            display.className,
            "max-w-4xl text-balance font-bold text-[2.5rem] leading-[2.75rem] tracking-[-0.03em] md:text-[4.5rem] md:leading-[4.75rem]"
          )}
        >
          Build your product.
          <br />
          <span className="text-product">Not your setup.</span>
        </h1>
        <p className="max-w-[38rem] text-pretty text-lg text-muted-foreground md:text-xl md:leading-8">
          Every starter kit hands you auth and payments. This one also hands your agent
          the rules that keep them intact.
        </p>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-4 pt-2">
          <CutButton href={REPO_URL}>Clone the repo</CutButton>
          {/* @catalyst:auth-start */}
          <Link href="/register" className="cta-secondary">
            Try the live preview
          </Link>
          {/* @catalyst:auth-end */}
          <Link
            href={CATALYST_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center gap-1 px-3 font-semibold text-muted-foreground transition-colors hover:text-foreground"
          >
            Learn more
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
