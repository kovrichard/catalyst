"use client";

import type { TranscriptLine } from "../transcript";
import { SessionDemo, type SessionPace } from "./session";

const PACE: SessionPace = {
  wordEvery: 90,
  charEvery: 40,
  after: { you: 500, agent: 1000, note: 900, miss: 0, pass: 450 },
  passRuns: [1500, 1900, 1700],
  hold: 2600,
};

export function ShipLoopDemo({
  label,
  lines,
}: Readonly<{ label: string; lines: TranscriptLine[] }>) {
  return (
    <SessionDemo
      label={label}
      lines={lines}
      pace={PACE}
      height={304}
      compactHeight={432}
      className="k7sl"
    />
  );
}
