"use client";

import type { TranscriptLine } from "../transcript";
import { SessionDemo, type SessionPace } from "./session";

const PACE: SessionPace = {
  wordEvery: 80,
  charEvery: 32,
  after: { you: 500, agent: 1200, note: 1000, miss: 800, pass: 0 },
  passRuns: [],
  hold: 2600,
};

export function ReviewLoopDemo({
  label,
  lines,
}: Readonly<{ label: string; lines: TranscriptLine[] }>) {
  return (
    <SessionDemo
      label={label}
      lines={lines}
      pace={PACE}
      height={384}
      compactHeight={584}
      className="k7rl"
    />
  );
}
