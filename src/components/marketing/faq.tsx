import { ChevronDown } from "lucide-react";
import { display } from "@/lib/fonts";
import { cn } from "@/lib/utils";
import { mono } from "./fonts";
import { faqPageLd, JsonLd } from "./json-ld";
import { BEAT_HEADLINE } from "./story-beat";

const FAQ = [
  {
    question: "What is Catalyst?",
    answer:
      "Catalyst is a Next.js starter kit for building products with AI coding agents. Auth, payments, email and an MCP server come wired in, and nine checks run every time your coding agent stops.",
  },
  {
    question: "Which checks run when the agent stops?",
    answer:
      "Biome, TypeScript, knip, jscpd, klint, madge, line endings, secretlint and a lockfile sync check. Any failure goes back to the agent with the reason attached. It fixes the code and runs again, and you see the diff once everything is green.",
  },
  {
    question: "Which coding agents does it work with?",
    answer:
      "Catalyst ships its AGENTS.md, hooks and skills for Claude Code, Cursor, Codex and opencode.",
  },
  {
    question: "Can I remove the parts I don't need?",
    answer:
      "Yes. Catalyst ships with everything wired up, and `bun run configure` removes what you don't need.",
  },
  {
    question: "What does the MCP server do?",
    answer:
      "It answers at `/api/mcp`. Users mint API keys in settings, and each key gets its own rate limit. Every query is scoped to the key's owner, and nothing is exposed unless you list it. It starts read-only; adding write access is your call.",
  },
  {
    question: "Can I use it in a commercial product?",
    answer:
      "Catalyst has no licence file yet, so default copyright applies. Email yes@konvert7.com before you build a product on it.",
  },
];

type FaqEntry = (typeof FAQ)[number];

function withoutBackticks(text: string) {
  return text.replaceAll("`", "");
}

function WithInlineCode({ text }: { text: string }) {
  return text.split("`").map((part, i) =>
    i % 2 === 1 ? (
      <code key={part} className={cn(mono.className, "text-[0.9em] text-foreground")}>
        {part}
      </code>
    ) : (
      part
    )
  );
}

function FaqItem({ question, answer }: FaqEntry) {
  return (
    <details name="faq" className="group border-b">
      <summary
        className={cn(
          display.className,
          "flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold text-lg tracking-tight sm:text-xl [&::-webkit-details-marker]:hidden"
        )}
      >
        {question}
        <ChevronDown
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
        />
      </summary>
      <p className="max-w-2xl pb-6 text-lg text-muted-foreground leading-relaxed">
        <WithInlineCode text={answer} />
      </p>
    </details>
  );
}

function FaqColumn({ entries, className }: { entries: FaqEntry[]; className: string }) {
  return (
    <div className={cn("flex flex-col", className)}>
      {entries.map((entry) => (
        <FaqItem key={entry.question} {...entry} />
      ))}
    </div>
  );
}

export function Faq() {
  const middle = Math.ceil(FAQ.length / 2);
  const plainFaq = FAQ.map(({ question, answer }) => ({
    question,
    answer: withoutBackticks(answer),
  }));

  return (
    // biome-ignore lint/correctness/useUniqueElementIds: deep-linkable page anchor
    <section id="faq" className="w-full bg-muted/20">
      <JsonLd data={faqPageLd(plainFaq)} />
      <div className="container flex flex-col gap-16 py-32">
        <h2 className={cn(display.className, BEAT_HEADLINE)}>Before you clone it.</h2>
        <div className="grid w-full grid-cols-1 items-start gap-x-12 lg:grid-cols-2">
          <FaqColumn entries={FAQ.slice(0, middle)} className="border-t" />
          <FaqColumn entries={FAQ.slice(middle)} className="lg:border-t" />
        </div>
      </div>
    </section>
  );
}
