"use client";

import { useMemo } from "react";
import { PRODUCT_STAGE } from "@/components/landing/shared/demos/product-stage";
import {
  type Act,
  Caret,
  Spinner,
  Stage,
  States,
  Stream,
} from "@/components/landing/stage";
import { cn } from "@/lib/utils";
import { Transcript, type TranscriptLine } from "../transcript";
import "./session.css";

type SessionState = { shown: number; typed: number; words: number; passed: number };
type Phase = "hidden" | "current" | "done";

export type SessionPace = {
  wordEvery: number;
  charEvery: number;
  after: Record<TranscriptLine["kind"], number>;
  passRuns: number[];
  hold: number;
};

const COMPLETE = 9999;

const OPENING: SessionState = { shown: 1, typed: COMPLETE, words: COMPLETE, passed: 0 };

function finished(lines: TranscriptLine[]): SessionState {
  return { shown: lines.length, typed: COMPLETE, words: COMPLETE, passed: COMPLETE };
}

function wordCount(text: string): number {
  return text.split(" ").length;
}

async function streamAgent(
  a: Act<SessionState>,
  index: number,
  text: string,
  pace: SessionPace
) {
  a.put({ shown: index + 1, words: 0 });

  for (let n = 1; n <= wordCount(text); n++) {
    await a.wait(pace.wordEvery);
    a.put({ words: n });
  }
}

async function typeYou(
  a: Act<SessionState>,
  index: number,
  text: string,
  pace: SessionPace
) {
  a.put({ shown: index + 1, typed: 0 });
  await a.wait(450);

  for (let n = 1; n <= text.length; n++) {
    a.put({ typed: n });
    await a.wait(pace.charEvery);
  }
}

async function runPass(a: Act<SessionState>, index: number, run: number) {
  a.put({ shown: index + 1 });
  await a.wait(run);
  a.put((s) => ({ passed: s.passed + 1 }));
}

async function playLine(
  a: Act<SessionState>,
  line: TranscriptLine,
  index: number,
  pace: SessionPace,
  passIndex: number
) {
  a.mark(`line-${index}`);

  if (line.kind === "agent") {
    await streamAgent(a, index, line.text, pace);
  } else if (line.kind === "you") {
    await typeYou(a, index, line.text, pace);
  } else if (line.kind === "pass") {
    await runPass(a, index, pace.passRuns[passIndex] ?? 1400);
  } else {
    a.put({ shown: index + 1 });
  }

  await a.wait(pace.after[line.kind]);
}

function makeScript(lines: TranscriptLine[], pace: SessionPace) {
  return async function script(a: Act<SessionState>) {
    await a.wait(900);
    let passIndex = 0;

    for (let i = 1; i < lines.length; i++) {
      await playLine(a, lines[i], i, pace, passIndex);

      if (lines[i].kind === "pass") {
        passIndex++;
      }
    }

    a.mark("payoff");
    await a.wait(pace.hold);
  };
}

function phaseOf(index: number, s: SessionState): Phase {
  if (index >= s.shown) {
    return "hidden";
  }

  return index === s.shown - 1 ? "current" : "done";
}

function wordSegments(text: string): { from: number; chars: string }[] {
  const words = text.split(" ");
  let from = 0;

  return words.map((word, i) => {
    const chars = i < words.length - 1 ? `${word} ` : word;
    const segment = { from, chars };
    from += chars.length;

    return segment;
  });
}

function TypedWord({
  from,
  chars,
  count,
}: Readonly<{ from: number; chars: string; count: number }>) {
  const typed = Math.max(0, count - from);
  const pending = typed < chars.length;

  return (
    <span>
      {chars.slice(0, typed)}
      {pending && count >= from ? (
        <span className="k7cs-caret" data-snap>
          <Caret still />
        </span>
      ) : null}
      {pending ? (
        <span className="k7cs-ghost" data-snap>
          {chars.slice(typed)}
        </span>
      ) : null}
    </span>
  );
}

function Typed({ text, count }: Readonly<{ text: string; count: number }>) {
  return (
    <span className="k7cs-text" data-typing>
      {wordSegments(text).map(({ from, chars }) => (
        <TypedWord key={from} from={from} chars={chars} count={count} />
      ))}
    </span>
  );
}

function Speaker({
  kind,
  text,
  phase,
  s,
}: Readonly<{ kind: "you" | "agent"; text: string; phase: Phase; s: SessionState }>) {
  const live = phase === "current";

  return (
    <div
      className="k7cs-speaker"
      data-kind={kind}
      data-on={phase !== "hidden" || undefined}
    >
      <span className="k7cs-who">{kind}</span>
      {kind === "you" ? (
        <Typed text={text} count={live ? s.typed : COMPLETE} />
      ) : (
        <Stream className="k7cs-text" text={text} count={live ? s.words : COMPLETE} />
      )}
    </div>
  );
}

function PassChecks({ checks }: Readonly<{ checks: string[] }>) {
  return (
    <span className="k7cs-checks">
      {checks.map((check, i) => (
        <span key={check}>
          {check}
          {i < checks.length - 1 && <span className="k7cs-dot">·</span>}
        </span>
      ))}
    </span>
  );
}

function PassMark({ passed }: Readonly<{ passed: boolean }>) {
  return (
    <States
      align="start"
      className="k7cs-mark"
      value={passed ? "pass" : "running"}
      states={{ running: <Spinner size={12} />, pass: "✓" }}
    />
  );
}

function Line({
  line,
  index,
  passIndex,
  s,
}: Readonly<{
  line: TranscriptLine;
  index: number;
  passIndex: number;
  s: SessionState;
}>) {
  const phase = phaseOf(index, s);
  const on = phase !== "hidden" || undefined;

  if (line.kind === "note") {
    return (
      <div className="k7cs-note" data-on={on}>
        <Stream text={`# ${line.text}`} count={COMPLETE} />
      </div>
    );
  }

  if (line.kind === "miss") {
    return (
      <div className="k7cs-verdict" data-kind="miss" data-on={on}>
        <span className="k7cs-mark">✗</span>
        <Stream className="k7cs-text" text={line.text} count={COMPLETE} />
      </div>
    );
  }

  if (line.kind === "pass") {
    const passed = passIndex < s.passed;

    return (
      <div className="k7cs-verdict" data-kind={passed ? "pass" : "running"} data-on={on}>
        <PassMark passed={passed} />
        <span className="k7cs-body">
          <span className="k7cs-tool">{line.tool}</span>
          <PassChecks checks={line.checks} />
        </span>
      </div>
    );
  }

  return <Speaker kind={line.kind} text={line.text} phase={phase} s={s} />;
}

function passIndexes(lines: TranscriptLine[]): number[] {
  let count = 0;

  return lines.map((line) => (line.kind === "pass" ? count++ : -1));
}

export function SessionDemo({
  label,
  lines,
  pace,
  height,
  compactHeight,
  className,
}: Readonly<{
  label: string;
  lines: TranscriptLine[];
  pace: SessionPace;
  height: number;
  compactHeight: number;
  className?: string;
}>) {
  const script = useMemo(() => makeScript(lines, pace), [lines, pace]);
  const poster = useMemo(() => finished(lines), [lines]);
  const passes = useMemo(() => passIndexes(lines), [lines]);

  return (
    <div className="min-w-0">
      <div className="sr-only">
        <Transcript label={label} lines={lines} />
      </div>
      <div aria-hidden="true">
        <Stage
          {...PRODUCT_STAGE}
          height={height}
          compact={{ ...PRODUCT_STAGE.compact, height: compactHeight }}
          initial={OPENING}
          poster={poster}
          script={script}
          className={cn("product-demo k7cs", className)}
        >
          {(s) => (
            <div className="product-mask">
              <div className="k7cs-log">
                {lines.map((line, i) => (
                  // biome-ignore lint/suspicious/noArrayIndexKey: a fixed script whose position is the identity
                  <Line key={i} line={line} index={i} passIndex={passes[i]} s={s} />
                ))}
              </div>
            </div>
          )}
        </Stage>
      </div>
    </div>
  );
}
