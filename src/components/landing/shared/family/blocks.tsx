import { ChevronDown } from "lucide-react";
import type { ReactNode } from "react";
import { display } from "@/components/landing/content/fonts";
import { InlineCode } from "@/components/landing/shared/inline-code";
import type { Stat } from "@/components/landing/shared/proof-stats";
import type { FaqEntry } from "@/lib/landing/faq";
import { cn } from "@/lib/utils";
import { FamilySection } from "./section";

export function FamilyStats({ stats }: { stats: Stat[] }) {
  if (stats.length === 0) {
    return null;
  }

  return (
    <dl className="flex flex-wrap gap-x-8 gap-y-2 text-sm">
      {stats.map(({ label, value }) => (
        <div key={label} className="flex items-baseline gap-2">
          <dt className="order-2 text-muted-foreground">{label}</dt>
          <dd className="order-1 font-semibold text-foreground tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function WithInlineCode({ text }: { text: string }) {
  return text
    .split("`")
    .map((part, i) => (i % 2 === 1 ? <InlineCode key={part}>{part}</InlineCode> : part));
}

function FaqItem({ question, answer }: FaqEntry) {
  return (
    <details name="faq" className="group border-b">
      <summary
        className={cn(
          display.className,
          "flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold text-lg tracking-tight sm:text-xl sm:leading-8 [&::-webkit-details-marker]:hidden"
        )}
      >
        {question}
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
        />
      </summary>
      <p className="max-w-2xl pb-6 text-lg text-muted-foreground">
        <WithInlineCode text={answer} />
      </p>
    </details>
  );
}

function FaqColumn({
  entries,
  className,
}: {
  entries: readonly FaqEntry[];
  className: string;
}) {
  return (
    <div className={cn("flex flex-col", className)}>
      {entries.map((entry) => (
        <FaqItem key={entry.question} {...entry} />
      ))}
    </div>
  );
}

function halves<T>(items: readonly T[]): [readonly T[], readonly T[]] {
  const middle = Math.ceil(items.length / 2);

  return [items.slice(0, middle), items.slice(middle)];
}

export function FamilyFaq({
  title,
  label = "questions",
  faq,
}: {
  title: ReactNode;
  label?: string;
  faq: readonly FaqEntry[];
}) {
  const [left, right] = halves(faq);

  return (
    <FamilySection anchor="faq" label={label} title={title}>
      <div className="grid w-full grid-cols-1 items-start gap-x-12 lg:grid-cols-2">
        <FaqColumn entries={left} className="border-t" />
        <FaqColumn entries={right} className="lg:border-t" />
      </div>
    </FamilySection>
  );
}

export function FamilyCta({ children }: { children: ReactNode }) {
  return (
    <section className="fam-frame fam-rule fam-field fam-cut">
      <div className="fam-cell flex flex-col items-start gap-8 py-12 sm:py-20 lg:items-center lg:text-center">
        {children}
      </div>
    </section>
  );
}
