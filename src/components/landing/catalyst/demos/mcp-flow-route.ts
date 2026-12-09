type Spot = { x: number; y: number };
type Axis = "x" | "y";

type Box = { left: number; top: number; width: number; height: number };

export type FlowLayout = {
  width: number;
  height: number;
  axis: Axis;
  clients: Spot[];
  merge: Spot;
  tip: Spot;
  gates: number[];
  models: Box;
};

const LINE_Y = 92;
const MERGE_X = 152;
const SENDER_X = 108;

export const WIDE_FLOW: FlowLayout = {
  width: 1166,
  height: 200,
  axis: "x",
  clients: [
    { x: SENDER_X, y: LINE_Y - 36 },
    { x: SENDER_X, y: LINE_Y },
    { x: SENDER_X, y: LINE_Y + 36 },
  ],
  merge: { x: MERGE_X, y: LINE_Y },
  tip: { x: 946, y: LINE_Y },
  gates: [0, 1, 2, 3].map((i) => MERGE_X + (794 * (i + 0.5)) / 4),
  models: { left: 954, top: LINE_Y - 38, width: 212, height: 76 },
};

const SPINE_X = 179;

export const COMPACT_FLOW: FlowLayout = {
  width: 358,
  height: 512,
  axis: "y",
  clients: [
    { x: SPINE_X - 118, y: 46 },
    { x: SPINE_X, y: 46 },
    { x: SPINE_X + 118, y: 46 },
  ],
  merge: { x: SPINE_X, y: 84 },
  tip: { x: SPINE_X, y: 424 },
  gates: [126, 210, 294, 378],
  models: { left: 16, top: 432, width: 326, height: 64 },
};

function controls(a: Spot, b: Spot, axis: Axis): [Spot, Spot] {
  if (axis === "x") {
    const mid = (a.x + b.x) / 2;

    return [
      { x: mid, y: a.y },
      { x: mid, y: b.y },
    ];
  }

  const mid = (a.y + b.y) / 2;

  return [
    { x: a.x, y: mid },
    { x: b.x, y: mid },
  ];
}

function pointOnBend(a: Spot, c: [Spot, Spot], b: Spot, t: number): Spot {
  const u = 1 - t;
  const w = [u * u * u, 3 * u * u * t, 3 * u * t * t, t * t * t];

  return {
    x: w[0] * a.x + w[1] * c[0].x + w[2] * c[1].x + w[3] * b.x,
    y: w[0] * a.y + w[1] * c[0].y + w[2] * c[1].y + w[3] * b.y,
  };
}

function bendLength(a: Spot, b: Spot, axis: Axis): number {
  const c = controls(a, b, axis);
  let length = 0;
  let prev = a;

  for (let i = 1; i <= 64; i++) {
    const next = pointOnBend(a, c, b, i / 64);
    length += Math.hypot(next.x - prev.x, next.y - prev.y);
    prev = next;
  }

  return length;
}

export function bendPath(from: Spot, layout: FlowLayout): string {
  const [c1, c2] = controls(from, layout.merge, layout.axis);
  const to = layout.merge;

  return `M${from.x} ${from.y}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${to.x} ${to.y}`;
}

export function spinePath(layout: FlowLayout): string {
  return `M${layout.merge.x} ${layout.merge.y}L${layout.tip.x} ${layout.tip.y}`;
}

export function routePath(from: Spot, layout: FlowLayout): string {
  return `${bendPath(from, layout)}L${layout.tip.x} ${layout.tip.y}`;
}

export function arrowPath({ axis, tip }: FlowLayout): string {
  if (axis === "x") {
    return `M${tip.x - 8} ${tip.y - 5}L${tip.x} ${tip.y}L${tip.x - 8} ${tip.y + 5}Z`;
  }

  return `M${tip.x - 5} ${tip.y - 8}L${tip.x} ${tip.y}L${tip.x + 5} ${tip.y - 8}Z`;
}

export function routeStops(from: Spot, layout: FlowLayout): number[] {
  const { axis, merge, tip, gates } = layout;
  const bend = bendLength(from, merge, axis);
  const spine = axis === "x" ? tip.x - merge.x : tip.y - merge.y;
  const start = axis === "x" ? merge.x : merge.y;
  const total = bend + spine;

  return [0, ...gates.map((g) => ((bend + g - start) / total) * 100), 100];
}
