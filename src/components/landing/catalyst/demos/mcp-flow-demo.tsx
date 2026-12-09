"use client";

import type { CSSProperties } from "react";
import { display, mono } from "@/components/landing/content/fonts";
import { PRODUCT_STAGE } from "@/components/landing/shared/demos/product-stage";
import { type Act, Check, Stage } from "@/components/landing/stage";
import { cn } from "@/lib/utils";
import {
  arrowPath,
  bendPath,
  COMPACT_FLOW,
  type FlowLayout,
  routePath,
  routeStops,
  spinePath,
  WIDE_FLOW,
} from "./mcp-flow-route";
import "./mcp-flow-demo.css";

type Gate = { title: string; detail: string };
type Request = {
  sent: boolean;
  stop: number;
  travel: number;
  checking: number;
  passed: number;
  lit: boolean;
};

const GATE_COUNT = 4;
const ARRIVED = GATE_COUNT + 1;

const initial: Request = {
  sent: false,
  stop: 0,
  travel: 0,
  checking: 0,
  passed: 0,
  lit: false,
};
const poster: Request = {
  sent: true,
  stop: ARRIVED,
  travel: 0,
  checking: GATE_COUNT,
  passed: GATE_COUNT,
  lit: true,
};

async function script(a: Act<Request>) {
  await a.wait(800);
  a.mark("send");
  a.put({ sent: true });
  await a.wait(450);

  for (let gate = 1; gate <= GATE_COUNT; gate++) {
    const travel = gate === 1 ? 950 : 700;
    a.put({ stop: gate, travel });
    await a.wait(travel);
    a.put({ checking: gate });
    await a.wait(380);
    a.put({ passed: gate });
    await a.wait(240);
  }

  a.put({ stop: ARRIVED, travel: 520 });
  await a.wait(520);
  a.mark("payoff");
  a.put({ lit: true });
  await a.wait(2800);
}

function travelOf(layout: FlowLayout) {
  const sender = layout.clients[0];

  return { route: routePath(sender, layout), stops: routeStops(sender, layout) };
}

const TRAVEL = { wide: travelOf(WIDE_FLOW), compact: travelOf(COMPACT_FLOW) };

function gateSpot(layout: FlowLayout, i: number) {
  const along = layout.gates[i];

  return layout.axis === "x"
    ? { left: along, top: layout.merge.y }
    : { left: layout.merge.x, top: along };
}

function Lines({
  flow,
  lit,
  route,
}: Readonly<{ flow: FlowLayout; lit: number; route: string }>) {
  return (
    <svg
      className="k7mf-lines"
      width={flow.width}
      height={flow.height}
      aria-hidden="true"
    >
      {flow.clients.map((c) => (
        <path key={c.x + c.y} className="k7mf-rail" d={bendPath(c, flow)} />
      ))}
      <path className="k7mf-rail" d={spinePath(flow)} />
      <path className="k7mf-head" d={arrowPath(flow)} />
      <path
        className="k7mf-lit"
        d={route}
        pathLength={1}
        style={{ strokeDashoffset: 1 - lit / 100 }}
      />
    </svg>
  );
}

function GateMark({
  gate,
  index,
  flow,
  s,
}: Readonly<{ gate: Gate; index: number; flow: FlowLayout; s: Request }>) {
  const n = index + 1;
  const spot = gateSpot(flow, index);

  return (
    <li
      className="k7mf-gate"
      data-side={index % 2 === 0 ? "after" : "before"}
      data-passed={s.passed >= n || undefined}
      style={{ left: spot.left, top: spot.top }}
    >
      <Check
        className="k7mf-check"
        size={16}
        on={s.passed >= n}
        pending={s.checking >= n}
      />
      <span className="k7mf-tick" />
      <span className="k7mf-label">
        <span className="k7mf-title">{gate.title}</span>
        <span className="k7mf-detail">{gate.detail}</span>
      </span>
    </li>
  );
}

function Models({
  box,
  title,
  path,
  lit,
}: Readonly<{ box: FlowLayout["models"]; title: string; path: string; lit: boolean }>) {
  return (
    <div className="k7mf-models" data-lit={lit || undefined} style={box}>
      <span className={cn(display.className, "k7mf-models-title")}>{title}</span>
      <span className={cn(mono.className, "k7mf-models-path")}>{path}</span>
    </div>
  );
}

export function McpFlowDemo({
  label,
  clients,
  gates,
  models,
}: Readonly<{
  label: string;
  clients: string[];
  gates: Gate[];
  models: { title: string; path: string };
}>) {
  return (
    <Stage
      {...PRODUCT_STAGE}
      width={WIDE_FLOW.width}
      height={WIDE_FLOW.height}
      compact={{ below: 900, width: COMPACT_FLOW.width, height: COMPACT_FLOW.height }}
      initial={initial}
      poster={poster}
      script={script}
      className="product-demo k7mf"
    >
      {(s, _rect, layout) => {
        const flow = layout === "compact" ? COMPACT_FLOW : WIDE_FLOW;
        const { route, stops } = TRAVEL[layout];
        const at = s.sent ? stops[s.stop] : 0;
        const packet: CSSProperties = {
          offsetPath: `path("${route}")`,
          offsetDistance: `${at}%`,
        };

        return (
          <div
            className="k7mf-scene"
            style={{ ["--k7mf-travel" as string]: `${s.travel}ms` }}
          >
            <Lines flow={flow} lit={at} route={route} />
            <ul className="k7mf-clients">
              {clients.map((client, i) => (
                <li
                  key={client}
                  className="k7mf-client"
                  data-sending={(i === 0 && s.sent) || undefined}
                >
                  {client}
                </li>
              ))}
            </ul>
            <ol className="k7mf-gates" aria-label={label}>
              {gates.map((gate, i) => (
                <GateMark key={gate.title} gate={gate} index={i} flow={flow} s={s} />
              ))}
            </ol>
            <Models
              box={flow.models}
              title={models.title}
              path={models.path}
              lit={s.lit}
            />
            <span
              className="k7mf-packet"
              data-on={(s.sent && !s.lit) || undefined}
              style={packet}
            />
          </div>
        );
      }}
    </Stage>
  );
}
