import type { GroupId } from "@/components/site/nav";
import { CORE, absorberFacing, assemblies, drumPosition, insertion, ramp, relativePower } from "./core-model";

// One set of 121 cells plays four roles, because the groups work on the same
// problem: fuel assemblies, data samples on a network's edges, power readings
// over time, and results in a benchmark grid. All four are illustrations; none
// of them shows measured data.

export const COUNT = 121;

export type Cell = {
  x: number;
  y: number;
  /** Radius (hexagon, circle) or half side (square). */
  r: number;
  /** 0 to 1 along the blue power ramp. */
  v: number;
  alpha: number;
  /** Shape weights: hexagon and square; the remainder is a circle. */
  hex: number;
  square: number;
};

export type Frame = {
  w: number;
  h: number;
  /** Size of the labels. */
  label: number;
  /** The color behind the canvas, for marks that have to look cut out. */
  ground: string;
  sans: string;
  math: string;
};

export type Mechanism = {
  /** The finished diagram: where it starts running, and the still when motion is reduced. */
  still: number;
  /** Playback speed, so each one reaches its point while a visitor is still on it. */
  rate?: number;
  cell: (i: number, t: number, f: Frame, out: Cell) => void;
  /** Lines and labels, under the cells. */
  under: (ctx: CanvasRenderingContext2D, t: number, f: Frame) => void;
  /** Marks on top of the cells. */
  over?: (ctx: CanvasRenderingContext2D, t: number, f: Frame) => void;
};

const MAIZE = "#FFCB05";
const TEXT = "#C3D7EC";
const LINE = "#2C5C90";
const FAINT = "#1A4270";
const STEEL = "#4577AD";

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (a: number, b: number, x: number) => {
  const u = clamp((x - a) / (b - a));
  return u * u * (3 - 2 * u);
};
const mix = (a: number, b: number, u: number) => a + (b - a) * u;
const noise = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};
/** 12px on a phone, 14 to 15px beside words on a laptop, and never larger than body text. */
export const labelSize = (width: number) => clamp(8.5 + width * 0.0078, 12, 17);

function text(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  options: { font: string; color?: string; align?: CanvasTextAlign; base?: CanvasTextBaseline },
) {
  ctx.font = options.font;
  ctx.fillStyle = options.color ?? TEXT;
  ctx.textAlign = options.align ?? "left";
  ctx.textBaseline = options.base ?? "middle";
  ctx.fillText(label, x, y);
}

// ---------------------------------------------------------------- Reactors

// There are more cells than assemblies, so most assemblies are drawn by two
// cells that lie exactly on top of each other. Neighbors in the list stay
// neighbors in the core, which keeps the travel between schematics tidy.
const lattice = [...assemblies].sort((a, b) => a.x - b.x || a.y - b.y);
const assemblyOf = (i: number) => Math.floor(i / 2);

const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** A group of drums on one side turns in while the rest face away, and the group moves round. */
const bank = (t: number) => -2.2 + t * 0.42;
const turnOf = (k: number, t: number) => {
  const d = wrapAngle(drumPosition(k) - bank(t)) / 0.75;
  return Math.PI * (1 - Math.exp(-d * d));
};

let powerTime = NaN;
const power = new Float32Array(assemblies.length);
function solvePower(t: number) {
  if (t === powerTime) return;
  powerTime = t;
  const inserted = Array.from({ length: CORE.drums }, (_, k) => insertion(turnOf(k, t)));
  let max = 0;
  lattice.forEach(({ x, y }, i) => {
    power[i] = relativePower(x, y, (k) => inserted[k]);
    max = Math.max(max, power[i]);
  });
  for (let i = 0; i < power.length; i++) power[i] /= max;
}

const core = (f: Frame) => {
  const foot = f.label + 26;
  const pitch = Math.min(f.w, f.h - foot) / (2 * CORE.containerRadius + 0.1);
  return { pitch, cx: f.w / 2, cy: (f.h - foot) / 2 };
};

const reactors: Mechanism = {
  still: 3,
  cell(i, t, f, out) {
    solvePower(t);
    const { pitch, cx, cy } = core(f);
    const k = assemblyOf(i);
    out.x = cx + lattice[k].x * pitch;
    out.y = cy + lattice[k].y * pitch;
    out.r = pitch * 0.545;
    out.v = power[k];
    out.alpha = 1;
    out.hex = 1;
    out.square = 0;
  },
  under(ctx, t, f) {
    const { pitch, cx, cy } = core(f);
    const disc = (r: number) => {
      ctx.beginPath();
      ctx.arc(cx, cy, pitch * r, 0, Math.PI * 2);
    };
    // Container, then the reflector that fills it around the fuel.
    disc(CORE.containerRadius);
    ctx.fillStyle = "#0A3158";
    ctx.fill();
    disc(CORE.reflectorRadius);
    ctx.fillStyle = "#04213F";
    ctx.fill();
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1;
    ctx.stroke();

    for (let k = 0; k < CORE.drums; k++) {
      const a = drumPosition(k);
      const x = cx + Math.cos(a) * pitch * CORE.drumOrbit;
      const y = cy + Math.sin(a) * pitch * CORE.drumOrbit;
      const r = pitch * CORE.drumRadius;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = "#0A3158";
      ctx.fill();
      ctx.strokeStyle = STEEL;
      ctx.lineWidth = 1.25;
      ctx.stroke();
      const facing = absorberFacing(k, turnOf(k, t));
      const width = Math.max(2.5, pitch * CORE.absorberDepth * 1.3);
      ctx.beginPath();
      ctx.arc(x, y, r - width / 2 - 1.5, facing - CORE.absorberHalf, facing + CORE.absorberHalf);
      ctx.strokeStyle = MAIZE;
      ctx.lineWidth = width;
      ctx.stroke();
    }

    // Legend: the color scale for the map, and the one mark on the drums.
    const s = f.label;
    const font = `450 ${s}px ${f.sans}`;
    const bw = f.w < 480 ? 74 : 120;
    const y = f.h - s / 2 - 2;
    const g = ctx.createLinearGradient(0, 0, bw, 0);
    [0, 0.25, 0.5, 0.75, 1].forEach((v) => g.addColorStop(v, ramp(v)));
    ctx.fillStyle = g;
    ctx.fillRect(0, y - 4, bw, 8);
    text(ctx, "Relative power, low to high", bw + 12, y, { font });
    const x = bw + 12 + ctx.measureText("Relative power, low to high").width + (f.w < 480 ? 16 : 32);
    ctx.fillStyle = MAIZE;
    ctx.fillRect(x, y - 2, 20, 4);
    text(ctx, "Absorber", x + 28, y, { font });
  },
  over(ctx, _t, f) {
    // Shutdown rod positions.
    const { pitch, cx, cy } = core(f);
    ctx.fillStyle = f.ground;
    for (const cell of lattice) {
      if (!cell.rod) continue;
      ctx.beginPath();
      ctx.arc(cx + cell.x * pitch, cy + cell.y * pitch, pitch * CORE.rodRadius * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
  },
};

// --------------------------------------------------------------- Computing

type Edge = {
  col: 0 | 1;
  row: number;
  from: number;
  to: number;
  fn: (u: number) => number;
  symbol: string;
  pruned?: boolean;
};

const sinPi = (u: number) => Math.sin(u * Math.PI);
const edges: Edge[] = [
  { col: 0, row: 0, from: 0, to: 0, fn: sinPi, symbol: "sin" },
  { col: 0, row: 1, from: 0, to: 1, fn: () => 0, symbol: "", pruned: true },
  { col: 0, row: 2, from: 1, to: 0, fn: (u) => u * u * 1.8 - 0.9, symbol: "square" },
  { col: 0, row: 3, from: 1, to: 1, fn: () => 0, symbol: "", pruned: true },
  { col: 0, row: 4, from: 2, to: 0, fn: () => 0, symbol: "", pruned: true },
  { col: 0, row: 5, from: 2, to: 1, fn: (u) => u * 0.9, symbol: "linear" },
  { col: 1, row: 0, from: 0, to: 0, fn: (u) => Math.exp(u * 1.5) * 0.4 - 0.95, symbol: "exp" },
  { col: 1, row: 1, from: 1, to: 0, fn: (u) => u * u * 1.8 - 0.9, symbol: "square" },
];
const PER_EDGE = 15;
/** Long enough that the finished network holds for several seconds before it is fitted again. */
const KAN_LOOP = 24;

const kan = (f: Frame) => {
  const compact = f.w < 480;
  const foot = compact ? 46 : 78;
  const top = compact ? 4 : 10;
  const area = f.h - foot - top;
  const rowH = area / 6;
  const bh = rowH * 0.74;
  const bw = Math.min(bh * 1.55, f.w * 0.17);
  const boxX = [f.w * 0.29, f.w * 0.73];
  const boxY = (e: Edge) =>
    e.col === 0 ? top + rowH * (e.row + 0.5) : top + area * (e.row === 0 ? 0.31 : 0.69);
  return {
    compact,
    bw,
    bh,
    boxX,
    boxY,
    inputs: [0, 1, 2].map((k) => ({ x: f.w * 0.055, y: top + rowH * (k * 2 + 1) })),
    sums: [0, 1].map((k) => ({ x: f.w * 0.53, y: top + area * (k === 0 ? 0.31 : 0.69) })),
    out: { x: f.w * 0.95, y: top + area * 0.5 },
    foot: f.h - (compact ? 16 : 24),
  };
};

const pruneAt = (t: number) => smooth(5, 6.2, t % KAN_LOOP);
const fade = (t: number) => {
  const u = t % KAN_LOOP;
  return Math.min(smooth(0, 0.5, u) + (t < KAN_LOOP ? 1 : 0), 1) * (1 - smooth(KAN_LOOP - 0.6, KAN_LOOP, u));
};
const fitted = (e: Edge, k: number, u: number, t: number) => {
  const p = smooth(0.8, 4.4, t % KAN_LOOP);
  const start = 0.55 * Math.sin(u * 5 + k * 1.9) * Math.cos(k * 2.3 + u * 2);
  return mix(start, e.fn(u), p);
};

const computing: Mechanism = {
  still: 11,
  rate: 1.6,
  cell(i, t, f, out) {
    const g = kan(f);
    out.hex = 0;
    out.square = 0;
    if (i === COUNT - 1) {
      out.x = g.out.x;
      out.y = g.out.y;
      out.r = g.compact ? 5 : 8;
      out.v = 1;
      out.alpha = 1;
      return;
    }
    const k = Math.floor(i / PER_EDGE);
    const e = edges[k];
    const j = i % PER_EDGE;
    const u = ((j + 0.5) / PER_EDGE) * 2 - 1;
    const y = e.fn(u) + (noise(i * 3.1) - 0.5) * 0.42;
    out.x = g.boxX[e.col] + (u * g.bw * 0.88) / 2;
    out.y = g.boxY(e) - (clamp(y, -1.1, 1.1) * g.bh * 0.76) / 2;
    out.r = g.compact ? 1.3 : 2.1;
    out.v = 0.62;
    out.alpha = (e.pruned ? 1 - 0.8 * pruneAt(t) : 1) * mix(0.6, 1, fade(t));
  },
  under(ctx, t, f) {
    const g = kan(f);
    const show = fade(t);
    const pruned = pruneAt(t);
    const read = (k: number) => smooth(6.6 + k * 0.5, 7.1 + k * 0.5, t % KAN_LOOP) * show;
    const master = ctx.globalAlpha;

    edges.forEach((e, k) => {
      const x = g.boxX[e.col];
      const y = g.boxY(e);
      const a = e.col === 0 ? g.inputs[e.from] : g.sums[e.from];
      const b = e.col === 0 ? g.sums[e.to] : g.out;
      const alpha = e.pruned ? 1 - 0.82 * pruned * show : 1;
      ctx.globalAlpha = master * alpha;

      const wire = new Path2D();
      const left = x - g.bw / 2;
      const right = x + g.bw / 2;
      wire.moveTo(a.x, a.y);
      wire.bezierCurveTo(mix(a.x, left, 0.5), a.y, mix(a.x, left, 0.5), y, left, y);
      wire.moveTo(right, y);
      wire.bezierCurveTo(mix(right, b.x, 0.5), y, mix(right, b.x, 0.5), b.y, b.x, b.y);
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1.25;
      ctx.stroke(wire);
      // Signal moving through the edge, input to output.
      if (!e.pruned || pruned < 0.9) {
        ctx.save();
        ctx.setLineDash([10, 90]);
        ctx.lineDashOffset = -t * 52 - k * 31;
        ctx.strokeStyle = ramp(0.72, 0.9);
        ctx.lineWidth = 1.5;
        ctx.stroke(wire);
        ctx.restore();
      }

      ctx.fillStyle = "#041F3D";
      ctx.fillRect(left, y - g.bh / 2, g.bw, g.bh);
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1;
      ctx.strokeRect(left + 0.5, y - g.bh / 2 + 0.5, g.bw - 1, g.bh - 1);

      ctx.beginPath();
      for (let s = 0; s <= 40; s++) {
        const u = (s / 40) * 2 - 1;
        const v = clamp(fitted(e, k, u, t), -1.15, 1.15);
        ctx.lineTo(x + (u * g.bw * 0.88) / 2, y - (v * g.bh * 0.76) / 2);
      }
      ctx.strokeStyle = "#FFFFFF";
      ctx.globalAlpha = master * alpha * show;
      ctx.lineWidth = g.compact ? 1.5 : 2;
      ctx.stroke();
    });
    ctx.globalAlpha = master;

    const nodeR = g.compact ? 9 : 14;
    const mathSize = g.compact ? 14 : 20;
    g.inputs.forEach((p, k) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, nodeR, 0, Math.PI * 2);
      ctx.fillStyle = "#0B3F78";
      ctx.fill();
      drawMath(ctx, [{ s: "x", i: true }, { s: String(k + 1), sub: true }], p.x, p.y, mathSize * 0.86, f.math, "center");
    });
    g.sums.forEach((p) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, nodeR * 0.8, 0, Math.PI * 2);
      ctx.fillStyle = "#0B3F78";
      ctx.fill();
      text(ctx, "+", p.x, p.y + 1, { font: `400 ${mathSize}px ${f.math}`, color: "#FFFFFF", align: "center" });
    });
    drawMath(ctx, [{ s: "y", i: true }], g.out.x, g.out.y - nodeR - 6, mathSize, f.math, "center");

    // The network, read back as symbols once the dead edges are gone.
    const size = g.compact ? 19 : 32;
    const terms: { runs: Run[]; at: number }[] = [
      { runs: [{ s: "y", i: true }, { s: " = " }], at: 0 },
      { runs: [{ s: "exp(" }], at: 1 },
      { runs: [{ s: "sin(" }, { s: "πx", i: true }, { s: "1", sub: true }, { s: ")" }], at: 2 },
      { runs: [{ s: " + " }, { s: "x", i: true }, { s: "2", sub: true }, { s: "2", sup: true, over: true }, { s: ")" }], at: 3 },
      { runs: [{ s: " + " }, { s: "x", i: true }, { s: "3", sub: true }, { s: "2", sup: true, over: true }], at: 4 },
    ];
    const total = terms.reduce((w, term) => w + mathWidth(ctx, term.runs, size, f.math), 0);
    let x = (f.w - total) / 2;
    terms.forEach((term) => {
      ctx.globalAlpha = master * read(term.at);
      x += drawMath(ctx, term.runs, x, g.foot, size, f.math, "left");
    });
    ctx.globalAlpha = master;
  },
};

type Run = { s: string; i?: boolean; sub?: boolean; sup?: boolean; over?: boolean };

function layoutMath(
  ctx: CanvasRenderingContext2D,
  runs: Run[],
  size: number,
  family: string,
  put?: (run: Run, x: number, dy: number) => void,
) {
  let x = 0;
  let previous = 0;
  runs.forEach((run) => {
    const scale = run.sub || run.sup ? 0.64 : 1;
    ctx.font = `${run.i ? "italic " : ""}400 ${size * scale}px ${family}`;
    const w = ctx.measureText(run.s).width;
    const at = run.over ? x - previous : x;
    put?.(run, at, run.sub ? size * 0.2 : run.sup ? -size * 0.36 : 0);
    if (!run.over) {
      x += w;
      previous = w;
    } else {
      x = Math.max(x, at + w);
    }
  });
  return x;
}

const mathWidth = (ctx: CanvasRenderingContext2D, runs: Run[], size: number, family: string) =>
  layoutMath(ctx, runs, size, family);

function drawMath(
  ctx: CanvasRenderingContext2D,
  runs: Run[],
  x: number,
  y: number,
  size: number,
  family: string,
  align: "left" | "center",
) {
  const width = layoutMath(ctx, runs, size, family);
  const x0 = align === "center" ? x - width / 2 : x;
  ctx.fillStyle = "#FFFFFF";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  layoutMath(ctx, runs, size, family, (run, dx, dy) => ctx.fillText(run.s, x0 + dx, y + size * 0.3 + dy));
  return width;
}

// ---------------------------------------------------------------- Controls

const PERIOD = 18;
const STEPS = 900;

const demandAt = (t: number) => {
  const u = (((t % PERIOD) + PERIOD) % PERIOD) / PERIOD;
  const knots = [
    [0, 0.94], [0.12, 0.94], [0.2, 0.52], [0.36, 0.52], [0.42, 0.72],
    [0.55, 0.72], [0.62, 0.34], [0.77, 0.34], [0.9, 0.94], [1, 0.94],
  ];
  for (let k = 1; k < knots.length; k++)
    if (u <= knots[k][0]) return mix(knots[k - 1][1], knots[k][1], (u - knots[k - 1][0]) / (knots[k][0] - knots[k - 1][0]));
  return 0.94;
};

// A rate-limited drum under proportional-integral control, with a lagged power
// response. Run for three periods so the stored one is the repeating state.
const response = (() => {
  const powerOut = new Float32Array(STEPS);
  const drumOut = new Float32Array(STEPS);
  const dt = PERIOD / STEPS;
  let p = 0.94;
  let drum = 0.6;
  let integral = 0.6;
  for (let s = 0; s < STEPS * 3; s++) {
    const error = demandAt(s * dt) - p;
    integral = clamp(integral + error * dt * 1.5);
    const command = clamp(integral + error * 1.25);
    drum += clamp(command - drum, -0.75 * dt, 0.75 * dt);
    const worth = (1 - Math.cos(drum * Math.PI)) / 2;
    p += ((worth * 1.18 - p) * dt) / 0.3;
    powerOut[s % STEPS] = p;
    drumOut[s % STEPS] = drum;
  }
  // The travel is small, so the plot shows it over its own range.
  const low = Math.min(...drumOut);
  const high = Math.max(...drumOut);
  const drumShown = drumOut.map((d) => 0.12 + (0.8 * (d - low)) / (high - low));
  return { powerOut, drumOut, drumShown };
})();
const sample = (table: Float32Array, t: number) => {
  const p = ((((t % PERIOD) + PERIOD) % PERIOD) / PERIOD) * STEPS;
  const k = Math.floor(p) % STEPS;
  return mix(table[k], table[(k + 1) % STEPS], p - Math.floor(p));
};

const START = 11;
const HISTORY = 11;
const plot = (f: Frame) => {
  const compact = f.w < 480;
  const now = f.w * (compact ? 0.76 : 0.78);
  return {
    compact,
    now,
    speed: now / HISTORY,
    top: compact ? 22 : 34,
    mid: f.h * 0.6,
    low: f.h * 0.72,
    bottom: f.h - (compact ? 26 : 40),
  };
};
const plotY = (g: ReturnType<typeof plot>, p: number) => mix(g.mid, g.top, clamp(p, 0, 1.05));

const controls: Mechanism = {
  still: 4,
  cell(i, t, f, out) {
    const g = plot(f);
    const gap = HISTORY / (COUNT - 1);
    const clock = t / gap;
    // Each cell is one reading; when it leaves on the left it becomes the next.
    const age = ((((COUNT - 1 - i + clock) % COUNT) + COUNT) % COUNT) * gap;
    out.x = g.now - age * g.speed;
    out.y = plotY(g, sample(response.powerOut, START + t - age));
    out.r = g.compact ? 1.7 : 2.6;
    out.v = 0.5 + 0.5 * smooth(HISTORY, 0, age);
    out.alpha = smooth(0, gap * 1.5, age) * smooth(HISTORY, HISTORY - 1, age);
    out.hex = 0;
    out.square = 0;
  },
  under(ctx, t, f) {
    const g = plot(f);
    const s = f.label;
    const font = `450 ${s}px ${f.sans}`;
    const time = (x: number) => START + t + (x - g.now) / g.speed;

    ctx.lineWidth = 1;
    ctx.strokeStyle = FAINT;
    ctx.beginPath();
    for (let k = 0; k <= 4; k++) {
      const y = Math.round(mix(g.mid, g.top, k / 4)) + 0.5;
      ctx.moveTo(0, y);
      ctx.lineTo(f.w, y);
    }
    ctx.moveTo(0, Math.round(g.bottom) + 0.5);
    ctx.lineTo(f.w, Math.round(g.bottom) + 0.5);
    ctx.stroke();

    ctx.strokeStyle = LINE;
    ctx.beginPath();
    ctx.moveTo(Math.round(g.now) + 0.5, g.top - 14);
    ctx.lineTo(Math.round(g.now) + 0.5, g.bottom);
    ctx.stroke();

    // Demand: known ahead of now, so it is drawn dashed into the future.
    const trace = (x0: number, x1: number, y: (x: number) => number) => {
      ctx.beginPath();
      for (let x = x0; x <= x1; x += 2) ctx.lineTo(x, y(x));
      ctx.stroke();
    };
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "#7FA9D6";
    trace(0, g.now, (x) => plotY(g, demandAt(time(x))));
    ctx.setLineDash([5, 5]);
    ctx.lineDashOffset = t * g.speed;
    trace(g.now, f.w, (x) => plotY(g, demandAt(time(x))));
    ctx.setLineDash([]);

    // Drum angle: the action behind the response.
    const drumY = (x: number) => mix(g.bottom, g.low, sample(response.drumShown, time(x)));
    ctx.beginPath();
    ctx.moveTo(0, g.bottom);
    for (let x = 0; x <= g.now; x += 2) ctx.lineTo(x, drumY(x));
    ctx.lineTo(g.now, g.bottom);
    ctx.closePath();
    ctx.fillStyle = "rgba(20,94,170,0.34)";
    ctx.fill();
    ctx.strokeStyle = ramp(0.6);
    ctx.lineWidth = 1.75;
    trace(0, g.now, drumY);

    // Key, drawn with the same marks as the traces.
    const ky = g.top - (g.compact ? 13 : 20);
    ctx.fillStyle = "#FFFFFF";
    for (let k = 0; k < 4; k++) {
      ctx.beginPath();
      ctx.arc(3 + k * 7, ky, g.compact ? 1.7 : 2.4, 0, Math.PI * 2);
      ctx.fill();
    }
    text(ctx, "Power", 34, ky, { font });
    const dx = 34 + ctx.measureText("Power").width + 24;
    ctx.strokeStyle = "#7FA9D6";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(dx, ky);
    ctx.lineTo(dx + 24, ky);
    ctx.stroke();
    text(ctx, "Demand", dx + 34, ky, { font });
    text(ctx, "Drums turned outward", 0, g.low - (g.compact ? 10 : 14), { font });
    text(ctx, "Now", g.now, g.bottom + (g.compact ? 14 : 20), { font, align: "center" });
    text(ctx, "Time", 0, g.bottom + (g.compact ? 14 : 20), { font });
  },
  over(ctx, t, f) {
    const g = plot(f);
    const y = plotY(g, sample(response.powerOut, START + t));
    ctx.beginPath();
    ctx.arc(g.now, y, g.compact ? 5 : 7, 0, Math.PI * 2);
    ctx.fillStyle = MAIZE;
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = f.ground;
    ctx.stroke();

    // The drum itself, seen from above, at the angle being commanded.
    const r = Math.min((f.w - g.now) * 0.24, (g.bottom - g.low) * 0.42);
    const x = f.w - r - 4;
    const cy = (g.low + g.bottom) / 2;
    ctx.beginPath();
    ctx.arc(x, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle = LINE;
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const facing = Math.PI - sample(response.drumOut, START + t) * Math.PI;
    ctx.beginPath();
    ctx.arc(x, cy, r - 3, facing - CORE.absorberHalf, facing + CORE.absorberHalf);
    ctx.strokeStyle = MAIZE;
    ctx.lineWidth = g.compact ? 3 : 4.5;
    ctx.stroke();
    // The core is to the left of the drum, so the arc turning left lowers power.
    const s = f.label;
    const reach = x - r - 5;
    ctx.beginPath();
    ctx.moveTo(reach, cy);
    ctx.lineTo(reach - 8, cy);
    ctx.strokeStyle = "#FFFFFF";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    const font = `450 ${s}px ${f.sans}`;
    if (g.compact) text(ctx, "Core", (g.now + x - r) / 2, cy - 13, { font, align: "center" });
    else text(ctx, "Core", reach - 13, cy, { font, align: "right" });
  },
};

// ---------------------------------------------------------------- Software

const SIDE = 11;
/** Long enough that the finished ranking holds for several seconds before the next one. */
const BENCH_LOOP = 20;
const SWEEP = 4.6;

const boards = [3, 17, 29].map((seed) => {
  const score = Array.from({ length: SIDE }, (_, row) => {
    const skill = noise(seed + row * 5.3);
    return Array.from({ length: SIDE }, (_, col) =>
      clamp(0.1 + skill * 0.62 + (noise(seed * 7 + row * 31 + col * 13) - 0.5) * 0.5),
    );
  });
  const mean = score.map((r) => r.reduce((a, b) => a + b, 0));
  const order = mean.map((_, row) => row).sort((a, b) => mean[b] - mean[a]);
  const rank = mean.map((_, row) => order.indexOf(row));
  return { score, order, rank };
});

const board = (f: Frame) => {
  const s = f.label;
  const pitch = Math.min((f.w - s * 2.4) / SIDE, (f.h - s * 2.6) / SIDE);
  const x0 = (f.w - pitch * SIDE) / 2 + s * 0.8;
  return { s, pitch, x0, y0: (f.h - pitch * SIDE - s * 2.6) / 2 + s * 2.2 };
};
const phase = (t: number) => {
  const u = t % BENCH_LOOP;
  const k = Math.floor(t / BENCH_LOOP) % boards.length;
  return { b: boards[k], before: boards[(k + boards.length - 1) % boards.length], u };
};
const rowY = (row: number, t: number) => {
  const { b, u } = phase(t);
  const start = SWEEP + 0.5 + b.rank[row] * 0.05;
  const p = smooth(start, start + 0.9, u);
  return mix(row, b.rank[row], p);
};

const software: Mechanism = {
  still: 9,
  rate: 1.4,
  cell(i, t, f, out) {
    const { pitch, x0, y0 } = board(f);
    const col = Math.floor(i / SIDE);
    const row = i % SIDE;
    const { b, before, u } = phase(t);
    const at = ((col + row * 0.16) / (SIDE + 2)) * SWEEP;
    const done = smooth(at, at + 0.25, u);
    out.x = x0 + (col + 0.5) * pitch;
    out.y = y0 + (rowY(row, t) + 0.5) * pitch;
    out.r = pitch * 0.5 - (f.w < 480 ? 1 : 1.75);
    // New scores replace the last ranking where it stands, so the board is never empty.
    out.v = 0.06 + 0.94 * mix(before.score[before.order[row]][col], b.score[row][col], done);
    out.alpha = 1;
    out.hex = 0;
    out.square = 1;
  },
  under(ctx, _t, f) {
    const { s, pitch, x0, y0 } = board(f);
    const font = `450 ${s}px ${f.sans}`;
    text(ctx, "Datasets", x0, y0 - s, { font });
    ctx.save();
    ctx.translate(x0 - s, y0);
    ctx.rotate(-Math.PI / 2);
    text(ctx, "Models", 0, 0, { font, align: "right" });
    ctx.restore();
  },
  over(ctx, t, f) {
    const { pitch, x0, y0 } = board(f);
    const { u } = phase(t);
    const a = smooth(SWEEP + 1.5, SWEEP + 1.9, u) * (1 - smooth(BENCH_LOOP - 1.4, BENCH_LOOP - 1, u));
    if (a <= 0) return;
    const master = ctx.globalAlpha;
    ctx.globalAlpha = master * a;
    ctx.strokeStyle = MAIZE;
    ctx.lineWidth = 2;
    ctx.strokeRect(x0 - 1, y0 - 1, pitch * SIDE + 2, pitch + 2);
    ctx.globalAlpha = master;
  },
};

export const mechanisms: Record<GroupId, Mechanism> = { reactors, computing, controls, software };
