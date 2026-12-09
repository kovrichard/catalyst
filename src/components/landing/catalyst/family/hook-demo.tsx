"use client";

import type { ReactNode } from "react";

import { FAMILY_STAGE } from "@/components/landing/shared/family/stage";
import {
  type Act,
  Badge,
  Check,
  Collapse,
  Connector,
  type Layout,
  type Rect,
  Stage,
  States,
  Stream,
  Window,
} from "@/components/landing/stage";
import "./hook-demo.css";

type Run = "idle" | "running" | "failed" | "passed";
type Mark = "wait" | "run" | "ok" | "fail";

type HookState = {
  pass: 1 | 2;
  done: number;
  resolved: number;
  run: Run;
  sent: boolean;
  back: boolean;
  fix: number;
  rerun: number;
  payoff: boolean;
};

type CheckRow = { name: string; reason?: string };

const PROMPT = 'Add a "last shipped" column to the projects table.';
const DONE = "Done. Added the column, the query, and the UI.";
const FIX =
  "Moving the query to src/lib/dao/projects.ts, adding shippedAt to the Project model, removing the copy.";
const SENT_BACK = "# sent back to the agent, not to you";
const PAYOFF = "# you open the diff. nothing to fix.";

const CHECKS: CheckRow[] = [
  { name: "check" },
  { name: "type-check", reason: "Property 'shippedAt' does not exist on type 'Project'" },
  { name: "knip" },
  { name: "jscpd", reason: "getLastShipped() duplicated across 2 files" },
  { name: "klint", reason: "projects-table.tsx: Prisma belongs in the DAO." },
  { name: "madge" },
  { name: "lf" },
  { name: "secretlint" },
  { name: "lock:check" },
];

const HANDBACK_FROM = "jscpd";

const SKY_TOKENS = {
  ...FAMILY_STAGE.tokens,
  "--ss-accent": "var(--product)",
  "--ss-accent-soft": "color-mix(in oklab, var(--product) 16%, transparent)",
};

const FAILING = CHECKS.flatMap((row, i) => (row.reason ? [i] : []));

function words(text: string) {
  return text.split(" ").length;
}

const initial: HookState = {
  pass: 1,
  done: 0,
  resolved: 0,
  run: "idle",
  sent: false,
  back: false,
  fix: 0,
  rerun: 0,
  payoff: false,
};

const poster: HookState = {
  pass: 2,
  done: words(DONE),
  resolved: CHECKS.length,
  run: "passed",
  sent: true,
  back: false,
  fix: words(FIX),
  rerun: FAILING.length,
  payoff: true,
};

async function stream(a: Act<HookState>, key: "done" | "fix", text: string) {
  for (let w = 1; w <= words(text); w++) {
    a.put({ [key]: w } as Partial<HookState>);
    await a.wait(70);
  }
}

async function script(a: Act<HookState>) {
  await a.wait(700);
  await stream(a, "done", DONE);
  await a.wait(500);

  a.mark("hook");
  a.put({ run: "running" });

  for (let i = 0; i < CHECKS.length; i++) {
    await a.wait(200);
    a.put({ resolved: i + 1 });

    if (CHECKS[i].reason) {
      await a.wait(260);
    }
  }

  await a.wait(200);
  a.mark("failed");
  a.put({ run: "failed" });
  await a.wait(1100);

  a.mark("back");
  a.put({ sent: true });
  await a.wait(450);
  a.put({ back: true });
  await a.wait(900);
  await stream(a, "fix", FIX);
  await a.wait(500);

  a.mark("rerun");
  a.put({ pass: 2, run: "running", back: false });
  await a.wait(500);

  for (let i = 1; i <= FAILING.length; i++) {
    a.put({ rerun: i });
    await a.wait(320);
  }

  a.put({ run: "passed" });
  await a.wait(600);
  a.mark("payoff");
  a.put({ payoff: true });
  await a.wait(3000);
}

function firstPass(s: HookState, i: number): Mark {
  if (i < s.resolved) {
    return FAILING.includes(i) ? "fail" : "ok";
  }

  return i === s.resolved && s.run === "running" ? "run" : "wait";
}

function secondPass(s: HookState, i: number): Mark {
  const failedAt = FAILING.indexOf(i);
  if (failedAt === -1 || s.run === "passed" || failedAt < s.rerun) {
    return "ok";
  }

  return "run";
}

function markFor(s: HookState, i: number): Mark {
  if (s.run === "idle") {
    return "wait";
  }

  return s.pass === 2 ? secondPass(s, i) : firstPass(s, i);
}

function FailMark() {
  return (
    <span className="ch-fail" aria-hidden="true">
      <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true">
        <circle cx="8" cy="8" r="8" />
        <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" />
      </svg>
    </span>
  );
}

function RowMark({ mark }: Readonly<{ mark: Mark }>) {
  return (
    <States
      className="ch-mark"
      value={mark === "fail" ? "fail" : "check"}
      states={{
        check: <Check on={mark === "ok"} pending={mark === "run"} />,
        fail: <FailMark />,
      }}
    />
  );
}

function reasonState(mark: Mark, pass: HookState["pass"]) {
  if (mark === "fail") {
    return "fail";
  }

  if (pass === 2) {
    return mark === "ok" ? "fixed" : "fixing";
  }

  return;
}

function CheckLine({
  row,
  mark,
  pass,
}: Readonly<{ row: CheckRow; mark: Mark; pass: HookState["pass"] }>) {
  return (
    <div className="ch-row" data-mark={mark}>
      <RowMark mark={mark} />
      <span className="ch-name">{row.name}</span>
      {row.reason ? (
        <span
          className="ch-reason"
          data-state={reasonState(mark, pass)}
          data-target={row.name === HANDBACK_FROM ? "handback-from" : undefined}
        >
          {row.reason}
        </span>
      ) : null}
    </div>
  );
}

const STATUS: Record<
  Exclude<Run, "idle">,
  { tone: "accent" | "danger" | "success"; label: string }
> = {
  running: { tone: "accent", label: "Running" },
  failed: { tone: "danger", label: `${FAILING.length} failed` },
  passed: { tone: "success", label: "Passed" },
};

function Status({ run }: Readonly<{ run: Run }>) {
  const shown = run === "idle" ? "running" : run;

  return (
    <Badge
      tone={STATUS[shown].tone}
      className="ch-status"
      data-on={run !== "idle" || undefined}
    >
      <States
        value={shown}
        states={{
          running: STATUS.running.label,
          failed: STATUS.failed.label,
          passed: STATUS.passed.label,
        }}
      />
    </Badge>
  );
}

function WideList({ s }: Readonly<{ s: HookState }>) {
  return (
    <div className="ch-list">
      {CHECKS.map((row, i) => (
        <CheckLine key={row.name} row={row} mark={markFor(s, i)} pass={s.pass} />
      ))}
    </div>
  );
}

function CompactList({ s }: Readonly<{ s: HookState }>) {
  return (
    <>
      <div className="ch-grid">
        {CHECKS.map((row, i) => {
          const mark = markFor(s, i);

          return (
            <div key={row.name} className="ch-row" data-mark={mark}>
              <RowMark mark={mark} />
              <span className="ch-name">{row.name}</span>
            </div>
          );
        })}
      </div>
      <div className="ch-reasons">
        {FAILING.map((i) => {
          const mark = markFor(s, i);

          return (
            <Collapse key={CHECKS[i].name} open={mark === "fail" || s.pass === 2}>
              <div className="ch-reason" data-state={reasonState(mark, s.pass)}>
                {CHECKS[i].reason}
              </div>
            </Collapse>
          );
        })}
      </div>
    </>
  );
}

function HookWindow({ s, layout }: Readonly<{ s: HookState; layout: Layout }>) {
  return (
    <Window title="Stop hook" className="ch-win ch-win--hook" data-target="hook">
      <div className="ch-body">
        <header className="ch-head">
          <span className="ch-count">{CHECKS.length} checks</span>
          <Status run={s.run} />
        </header>
        {layout === "wide" ? <WideList s={s} /> : <CompactList s={s} />}
        <div className="ch-foot">
          <Collapse open={s.sent && !s.payoff}>
            <div className="ch-note">{SENT_BACK}</div>
          </Collapse>
          <Collapse open={s.payoff}>
            <div className="ch-note ch-note--payoff">{PAYOFF}</div>
          </Collapse>
        </div>
      </div>
    </Window>
  );
}

function Turn({ who, children }: Readonly<{ who: string; children: ReactNode }>) {
  return (
    <div className="ch-turn" data-who={who}>
      <span className="ch-who">{who}</span>
      <span className="ch-said">{children}</span>
    </div>
  );
}

function AgentWindow({ s }: Readonly<{ s: HookState }>) {
  return (
    <Window title="Claude Code" className="ch-win ch-win--agent" data-target="agent">
      <div className="ch-session">
        <Turn who="you">{PROMPT}</Turn>
        <Collapse open={s.done > 0}>
          <Turn who="agent">
            <Stream text={DONE} count={s.done} />
          </Turn>
        </Collapse>
        <Collapse open={s.sent}>
          <div className="ch-note ch-note--session" data-target="sent-back">
            {SENT_BACK}
          </div>
        </Collapse>
        <Collapse open={s.fix > 0}>
          <Turn who="agent">
            <Stream text={FIX} count={s.fix} />
          </Turn>
        </Collapse>
        <Collapse open={s.payoff}>
          <div className="ch-note ch-note--session ch-note--payoff">{PAYOFF}</div>
        </Collapse>
      </div>
    </Window>
  );
}

function Handback({ s, rect }: Readonly<{ s: HookState; rect: (name: string) => Rect }>) {
  const agent = rect("agent");
  const reason = rect("handback-from");
  const sentBack = rect("sent-back");

  if (agent.width === 0 || reason.width === 0) {
    return null;
  }

  return (
    <Connector
      show={s.back}
      from={{ x: reason.x + reason.width + 12, y: reason.y + reason.height / 2 }}
      to={{ x: agent.x, y: sentBack.y + sentBack.height / 2 }}
      route="curve"
      dots="none"
      arrow
      className="ch-link"
    />
  );
}

function Scene({
  s,
  rect,
  layout,
}: Readonly<{ s: HookState; rect: (name: string) => Rect; layout: Layout }>) {
  return (
    <>
      <HookWindow s={s} layout={layout} />
      <AgentWindow s={s} />
      {layout === "wide" ? <Handback s={s} rect={rect} /> : null}
    </>
  );
}

export function HookDemo() {
  return (
    <Stage
      {...FAMILY_STAGE}
      tokens={SKY_TOKENS}
      width={1278}
      height={520}
      compact={{ below: 640, width: 358, height: 350 }}
      fidelity="realistic"
      initial={initial}
      poster={poster}
      script={script}
      className="ch"
    >
      {(s, rect, layout) => <Scene s={s} rect={rect} layout={layout} />}
    </Stage>
  );
}
