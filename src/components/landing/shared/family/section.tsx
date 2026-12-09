import type { ReactNode } from "react";
import { display } from "@/components/landing/content/fonts";
import { cn } from "@/lib/utils";

function FamilyHeading({ title, lead }: { title: ReactNode; lead?: ReactNode }) {
  return (
    <header className="flex max-w-3xl flex-col gap-6">
      <h2 className={cn(display.className, "fam-display fam-h2")}>{title}</h2>
      {lead ? <p className="fam-lead max-w-2xl">{lead}</p> : null}
    </header>
  );
}

export function FamilySection({
  anchor,
  label,
  title,
  lead,
  tinted = false,
  figure,
  children,
}: {
  anchor?: string;
  label?: string;
  title: ReactNode;
  lead?: ReactNode;
  tinted?: boolean;
  figure?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <section
      id={anchor}
      aria-label={label}
      className={cn("fam-rule scroll-mt-4", tinted && "fam-cut bg-[var(--fam-surface)]")}
    >
      {figure ? (
        <div className="fam-cell grid min-w-0 grid-cols-1 gap-12 xl:grid-cols-12 xl:grid-rows-[auto_1fr] xl:gap-x-8">
          <div className="min-w-0 xl:col-span-5">
            <FamilyHeading title={title} lead={lead} />
          </div>
          <div className="min-w-0 xl:col-span-7 xl:col-start-6 xl:row-span-2 xl:row-start-1">
            {figure}
          </div>
          <div className="min-w-0 xl:col-span-5 xl:self-end">{children}</div>
        </div>
      ) : (
        <div className="fam-cell flex min-w-0 flex-col gap-12">
          <FamilyHeading title={title} lead={lead} />
          {children}
        </div>
      )}
    </section>
  );
}
