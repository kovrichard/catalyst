import type { ReactNode } from "react";
import { mono } from "@/components/landing/content/fonts";
import { cn } from "@/lib/utils";

export type TranscriptLine =
  | { kind: "you" | "agent"; text: string }
  | { kind: "note"; text: string }
  | { kind: "miss"; text: string; tool?: string }
  | { kind: "pass"; checks: string[]; tool?: string };

const VERDICT_STYLE = {
  miss: { mark: "✗", line: "border-destructive/40 text-destructive" },
  pass: { mark: "✓", line: "border-success/50 text-success" },
};

function Verdict({
  kind,
  tool,
  children,
}: {
  kind: keyof typeof VERDICT_STYLE;
  tool?: string;
  children: ReactNode;
}) {
  const style = VERDICT_STYLE[kind];

  return (
    <li className={cn("col-start-2 flex gap-4 border-l py-1 pl-4", style.line)}>
      <span aria-hidden="true">{style.mark}</span>
      <span className="flex flex-col sm:flex-row sm:gap-4">
        {tool ? <span className="min-w-[6ch]">{tool}</span> : null}
        <span>{children}</span>
      </span>
    </li>
  );
}

function Line({ line }: { line: TranscriptLine }) {
  if (line.kind === "note") {
    return (
      <li className="col-start-2 py-2 text-muted-foreground italic">
        {`# ${line.text}`}
      </li>
    );
  }

  if (line.kind === "miss") {
    return (
      <Verdict kind="miss" tool={line.tool}>
        {line.text}
      </Verdict>
    );
  }

  if (line.kind === "pass") {
    return (
      <Verdict kind="pass" tool={line.tool}>
        <span className="flex flex-wrap gap-x-2">
          {line.checks.map((check, i) => (
            <span key={check}>
              {check}
              {i < line.checks.length - 1 && (
                <span aria-hidden="true" className="pl-2 text-success/50">
                  ·
                </span>
              )}
            </span>
          ))}
        </span>
      </Verdict>
    );
  }

  return (
    <li className="col-span-2 grid grid-cols-subgrid py-2">
      <span className="text-muted-foreground">{line.kind}</span>
      <span className={line.kind === "you" ? "text-foreground" : "text-foreground/70"}>
        {line.text}
      </span>
    </li>
  );
}

export function Transcript({ label, lines }: { label: string; lines: TranscriptLine[] }) {
  return (
    <ol
      aria-label={label}
      className={cn(
        mono.className,
        "grid grid-cols-[3rem_1fr] gap-x-4 overflow-x-auto p-4 text-xs sm:grid-cols-[4.5rem_1fr] sm:p-6 sm:text-sm"
      )}
    >
      {lines.map((line, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: static script that never reorders, and repeated notes share text
        <Line key={i} line={line} />
      ))}
    </ol>
  );
}
