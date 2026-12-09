import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { mono } from "@/components/landing/content/fonts";
import { cn } from "@/lib/utils";
import { externalProps } from "./external";

type PanelTone = "featured" | "plain" | "muted";

export function FamilyPanel({
  caption,
  meta,
  tone = "plain",
  className,
  children,
}: {
  caption: ReactNode;
  meta?: string;
  tone?: PanelTone;
  className?: string;
  children: ReactNode;
}) {
  return (
    <figure className={cn("fam-panel", className)} data-tone={tone}>
      <figcaption className="fam-panel-caption">
        <span className={cn(mono.className, "fam-panel-tab")}>
          <span className="min-w-0 truncate">{caption}</span>
        </span>
        {meta ? <span className="ml-auto hidden shrink-0 sm:inline">{meta}</span> : null}
      </figcaption>
      {children}
    </figure>
  );
}

export function CutButton({
  href,
  id,
  children,
  external = false,
}: {
  href: string;
  id?: string;
  children: ReactNode;
  external?: boolean;
}) {
  return (
    <Link id={id} href={href} className="fam-cta rounded-md" {...externalProps(external)}>
      <span className="fam-cta-body">{children}</span>
      <span aria-hidden="true" className="fam-cta-piece">
        <ArrowRight className="size-5" strokeWidth={2.25} />
      </span>
    </Link>
  );
}
