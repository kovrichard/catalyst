import { cacheLife } from "next/cache";
import Link from "next/link";
import type { ReactNode } from "react";
import CatalystBadge from "@/components/footer/catalyst-badge";
import GithubStars from "@/components/github-stars";
import type { LogoArt } from "@/components/landing/content/family-logo";
import { display } from "@/components/landing/content/fonts";
import { cn } from "@/lib/utils";
import { CutLogo } from "./logo";

export const FOOTER_LINK =
  "hover:text-foreground -mx-3 inline-flex min-h-12 items-center px-3 transition-colors";

async function currentYear() {
  "use cache";
  cacheLife("days");

  return new Date().getFullYear();
}

export function FamilyHeader({
  home,
  logo,
  tagline,
  actions,
}: {
  home: string;
  logo: LogoArt;
  tagline: ReactNode;
  actions: ReactNode;
}) {
  return (
    <header className="fam-frame flex h-(--fam-header) items-center gap-4 px-4 md:px-6">
      <div className="flex min-w-0 items-baseline gap-4">
        <Link href={home} className="flex h-12 shrink-0 items-center">
          <CutLogo art={logo} className="h-6 sm:h-7" />
        </Link>
        <span className="hidden truncate text-muted-foreground text-sm leading-none md:block">
          {tagline}
        </span>
      </div>
      <nav aria-label={logo.name} className="ml-auto flex items-center gap-2">
        {actions}
      </nav>
    </header>
  );
}

export async function FamilyFooter({
  logo,
  tagline,
  links,
  className,
}: {
  logo: LogoArt;
  tagline: string;
  links: ReactNode;
  className?: string;
}) {
  const year = await currentYear();

  return (
    <footer className={cn("fam-frame fam-rule", className)}>
      <div className="fam-cell flex flex-col gap-12 py-12 md:py-20">
        <div className="flex items-start justify-between gap-8">
          <div className="flex min-w-0 flex-col items-start gap-4">
            <CutLogo art={logo} className="h-7" />
            <p className="text-muted-foreground first-letter:uppercase">{tagline}</p>
          </div>
          <GithubStars className="flex shrink-0" />
        </div>
        <div className="flex flex-col gap-8 text-muted-foreground text-sm sm:grid sm:grid-cols-3 sm:items-center">
          <nav aria-label="Sitemap" className="flex flex-wrap gap-x-8">
            {links}
          </nav>
          <div className="flex items-center justify-between gap-8 sm:contents">
            <p className="sm:text-center">© {year} Konvert7</p>
            <div className="sm:justify-self-end">
              <CatalystBadge />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}

export function FamilyHero({
  title,
  lead,
  actions,
  aside,
  demo,
}: {
  title: ReactNode;
  lead: ReactNode;
  actions: ReactNode;
  aside: ReactNode;
  demo: ReactNode;
}) {
  return (
    <section className="fam-frame fam-rule grid grid-cols-1 lg:grid-cols-12 lg:gap-x-8">
      <div className="fam-cell flex min-w-0 flex-col items-start gap-6 pb-12 lg:col-span-8 lg:pt-12 lg:pr-0">
        <h1 className={cn(display.className, "fam-display fam-h1")}>{title}</h1>
        <p className="fam-lead max-w-[38rem]">{lead}</p>
        {actions}
      </div>
      <div className="fam-field fam-cut lg:col-span-12 lg:row-start-2">
        <div className="w-full">{demo}</div>
      </div>
      <div className="fam-cell flex min-w-0 flex-col gap-6 pt-8 lg:col-span-4 lg:col-start-9 lg:row-start-1 lg:justify-end lg:pb-12 lg:pl-0">
        {aside}
      </div>
    </section>
  );
}
