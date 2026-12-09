"use client";

import { useMemo } from "react";
import { PRODUCT_STAGE } from "@/components/landing/shared/demos/product-stage";
import { type Act, Stage, States, Stream } from "@/components/landing/stage";
import type { TranscriptLine } from "../transcript";
import "./closed-loop-demo.css";

type Loop = { lines: number; words: number; passed: number };

const ALL = 999;
const WORD_MS = 55;
const CHECK_MS = 190;
const READ_MISSES_MS = 1500;
const HOLD_MS = 2600;
const PAUSE_AFTER: Record<TranscriptLine["kind"], number> = {
  you: 0,
  agent: 450,
  note: 650,
  miss: 280,
  pass: 450,
};

function spokenWords(text: string): number {
  return text.split(" ").length;
}

function checksIn(lines: TranscriptLine[]): number {
  return lines.reduce(
    (n, line) => n + (line.kind === "pass" ? line.checks.length : 0),
    0
  );
}

async function reveal(a: Act<Loop>, line: TranscriptLine, shown: number) {
  if (line.kind === "agent") {
    a.put({ lines: shown, words: 0 });

    for (let w = 1; w <= spokenWords(line.text); w++) {
      await a.wait(WORD_MS);
      a.put({ words: w });
    }

    return;
  }

  a.put({ lines: shown });

  if (line.kind === "pass") {
    await a.wait(400);

    for (let c = 1; c <= line.checks.length; c++) {
      a.put({ passed: c });
      await a.wait(CHECK_MS);
    }
  }
}

function lastOfMisses(lines: TranscriptLine[], i: number): boolean {
  return lines[i].kind === "miss" && lines[i + 1]?.kind !== "miss";
}

function scriptFor(lines: TranscriptLine[]) {
  return async (a: Act<Loop>) => {
    await a.wait(700);

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i];
      if (line.kind === "miss" && lines[i - 1].kind !== "miss") {
        a.mark("misses");
      }

      if (line.kind === "pass") {
        a.mark("checks");
      }

      await reveal(a, line, i + 1);
      await a.wait(
        PAUSE_AFTER[line.kind] + (lastOfMisses(lines, i) ? READ_MISSES_MS : 0)
      );
    }

    a.mark("payoff");
    await a.wait(HOLD_MS);
  };
}

function Speaker({
  kind,
  text,
  words,
}: Readonly<{ kind: "you" | "agent"; text: string; words: number }>) {
  return (
    <>
      <span className="k7cl-who">{kind}</span>
      {kind === "agent" ? (
        <Stream className="k7cl-said" text={text} count={words} />
      ) : (
        <span className="k7cl-said">{text}</span>
      )}
    </>
  );
}

function NineChecks({ checks, passed }: Readonly<{ checks: string[]; passed: number }>) {
  return (
    <span className="k7cl-grid">
      {checks.map((check, i) => (
        <span key={check} className="k7cl-check" data-ok={i < passed || undefined}>
          <States
            align="start"
            className="k7cl-glyph"
            value={i < passed ? "ok" : "wait"}
            states={{ wait: "·", ok: "✓" }}
          />
          {check}
        </span>
      ))}
    </span>
  );
}

function Entry({
  line,
  on,
  words,
  passed,
}: Readonly<{ line: TranscriptLine; on: boolean; words: number; passed: number }>) {
  const shown = on || undefined;

  switch (line.kind) {
    case "you":
    case "agent":
      return (
        <div className="k7cl-turn" data-on={shown}>
          <Speaker kind={line.kind} text={line.text} words={words} />
        </div>
      );
    case "note":
      return <div className="k7cl-note" data-on={shown}>{`# ${line.text}`}</div>;
    case "miss":
      return (
        <div className="k7cl-verdict" data-tone="miss" data-on={shown}>
          <span className="k7cl-glyph">✗</span>
          <span className="k7cl-tool">{line.tool}</span>
          <span className="k7cl-said">{line.text}</span>
        </div>
      );
    case "pass":
      return (
        <div
          className="k7cl-verdict"
          data-tone={passed >= line.checks.length ? "pass" : "run"}
          data-on={shown}
        >
          <NineChecks checks={line.checks} passed={passed} />
        </div>
      );
  }
}

type Numbered = { line: TranscriptLine; at: number };

function hookRuns(lines: TranscriptLine[]): Numbered[][] {
  const runs: Numbered[][] = [];
  let run: Numbered[] = [];
  lines.forEach((line, at) => {
    if (at === 0 || line.kind === "note") {
      run = [];
      runs.push(run);
    }

    run.push({ line, at });
  });

  return runs;
}

export function ClosedLoopDemo({
  label,
  lines,
}: Readonly<{ label: string; lines: TranscriptLine[] }>) {
  const script = useMemo(() => scriptFor(lines), [lines]);
  const runs = useMemo(() => hookRuns(lines), [lines]);
  const poster = useMemo(
    () => ({ lines: lines.length, words: ALL, passed: checksIn(lines) }),
    [lines]
  );

  return (
    <Stage
      {...PRODUCT_STAGE}
      width={690}
      height={552}
      compact={{ ...PRODUCT_STAGE.compact, below: 520, height: 758 }}
      initial={{ lines: 1, words: 0, passed: 0 }}
      poster={poster}
      script={script}
      className="product-demo k7cl"
    >
      {(s) => (
        <div className="product-mask">
          <ol className="k7cl-log" aria-label={label}>
            {runs.map((run) => (
              <li key={run[0].at} className="k7cl-run">
                {run.map(({ line, at }) => (
                  <Entry
                    key={at}
                    line={line}
                    on={at < s.lines}
                    words={at === s.lines - 1 ? s.words : ALL}
                    passed={s.passed}
                  />
                ))}
              </li>
            ))}
          </ol>
        </div>
      )}
    </Stage>
  );
}
