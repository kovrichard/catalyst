import { ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

export function CutButton({
  href,
  children,
}: Readonly<{ href: string; children: ReactNode }>) {
  return (
    <Link href={href} className="cta-cut rounded-md">
      <span className="cta-cut-body">{children}</span>
      <span aria-hidden="true" className="cta-cut-piece">
        <ArrowRight className="size-5" strokeWidth={2.25} />
      </span>
    </Link>
  );
}
