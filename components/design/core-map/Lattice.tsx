"use client";

import { useState, type PointerEvent } from "react";
import type { GroupId } from "./content";
import { css, MAIZE, ramp, RAMP_MAX, RAMP_MIN } from "./view";

/*
 * Every group is drawn on the same ten by ten lattice. What a cell means changes
 * with the group: a fuel pin, a predicted value, a moment of power, a data fold.
 * The maize cell is the one being read.
 */

const N = 10;
type Reading = {
  /** 0 to 1 on the shared blue ramp, or null for an empty cell. */
  value: number | null;
  text: string;
};
type LatticeSpec = {
  caption: string;
  start: [row: number, col: number];
  read: (row: number, col: number) => Reading;
  overlay?: "rods" | "mean" | "demand";
};

/** Boiling-water bundle: leaner pins at the corners and edges, two water rods in the middle. */
const inRod = (r: number, c: number) =>
  ((r === 3 || r === 4) && (c === 5 || c === 6)) || ((r === 5 || r === 6) && (c === 3 || c === 4));
const GADOLINIA = new Set(["1,4", "4,1", "2,7", "7,2", "8,5", "5,8", "7,7"]);
function pinZone(r: number, c: number) {
  const edge = Math.min(r, c, N - 1 - r, N - 1 - c);
  const corner = Math.min(r, N - 1 - r) + Math.min(c, N - 1 - c);
  if (corner === 0) return 0;
  if (corner === 1) return 1;
  if (edge === 0 || corner === 2) return 2;
  return 3;
}
const ZONE_NAMES = ["lowest", "low", "medium", "high"];

/** A calibrated prediction: tight where there is data, wide where there is not. */
const mean = (x: number) => 4.6 + 2.5 * Math.sin(x * 0.72 - 0.5);
const spread = (x: number) => 0.6 + 0.045 * (x - 3) ** 2;

/** Load following: the plant is asked to step down and come back. */
const DEMAND = [9, 9, 9, 7, 5, 5, 5, 7, 9, 9];
const DELIVERED = [9, 9, 9, 8, 6, 5, 5, 6, 8, 9];

const SPECS: Record<GroupId, LatticeSpec> = {
  reactors: {
    caption: "Fuel bundle, enrichment by pin",
    start: [2, 2],
    overlay: "rods",
    read: (r, c) => {
      if (inRod(r, c)) return { value: null, text: "Water rod" };
      if (GADOLINIA.has(`${r},${c}`)) return { value: 0.62, text: "Pin with burnable absorber" };
      const zone = pinZone(r, c);
      return {
        value: [0.06, 0.26, 0.46, 0.84][zone],
        text: `Pin, ${ZONE_NAMES[zone]} enrichment`,
      };
    },
  },
  computing: {
    caption: "Prediction with its uncertainty",
    start: [2, 3],
    overlay: "mean",
    read: (r, c) => {
      const y = N - 1 - r;
      const z = (y - mean(c)) / spread(c);
      const p = Math.exp(-0.5 * z * z);
      const width = spread(c) > 1.2 ? "wide band, little data" : "narrow band, more data";
      return { value: p < 0.02 ? 0 : p * Math.min(1, 0.95 / Math.sqrt(spread(c) + 0.3)), text: `Input ${c + 1}: ${width}` };
    },
  },
  controls: {
    caption: "Power following demand",
    start: [N - 5, 5],
    overlay: "demand",
    read: (r, c) => {
      const y = N - 1 - r;
      const error = DELIVERED[c] - DEMAND[c];
      return {
        value: y < DELIVERED[c] ? 0.24 + 0.05 * y : null,
        text: `Step ${c + 1}: ${error === 0 ? "on demand" : error > 0 ? "above demand" : "below demand"}`,
      };
    },
  },
  software: {
    caption: "Ten-fold cross-validation",
    start: [3, 3],
    read: (r, c) =>
      r === c
        ? { value: 0.96, text: `Run ${r + 1}: fold ${c + 1} held out` }
        : { value: 0.2, text: `Run ${r + 1}: fold ${c + 1} trains` },
  },
};

const colour = (v: number) => css(ramp(RAMP_MIN + v * (RAMP_MAX - RAMP_MIN)));

function Overlay({ kind }: { kind: NonNullable<LatticeSpec["overlay"]> }) {
  if (kind === "rods") {
    return (
      <g fill="#fff" stroke="#00274c" strokeWidth={0.05}>
        <circle cx={6} cy={4} r={0.86} />
        <circle cx={4} cy={6} r={0.86} />
      </g>
    );
  }
  if (kind === "mean") {
    const points = Array.from({ length: 41 }, (_, i) => {
      const x = (i / 40) * 9;
      return `${(x + 0.5).toFixed(2)},${(N - 0.5 - mean(x)).toFixed(2)}`;
    });
    return (
      <g fill="none" strokeLinejoin="round">
        <polyline points={points.join(" ")} stroke="#fff" strokeWidth={0.22} />
        <polyline points={points.join(" ")} stroke="#00274c" strokeWidth={0.09} />
      </g>
    );
  }
  const d = DEMAND.map((v, i) => `${i === 0 ? "M0 " + (N - v) : "V" + (N - v)}H${i + 1}`).join("");
  return <path d={d} fill="none" stroke="#00274c" strokeWidth={0.1} />;
}

export function Lattice({ id }: { id: GroupId }) {
  const spec = SPECS[id];
  const [cell, setCell] = useState<[number, number] | null>(null);
  const [row, col] = cell ?? spec.start;

  function onMove(e: PointerEvent<SVGSVGElement>) {
    const box = e.currentTarget.getBoundingClientRect();
    const c = Math.floor(((e.clientX - box.left) / box.width) * N);
    const r = Math.floor(((e.clientY - box.top) / box.height) * N);
    if (c < 0 || r < 0 || c >= N || r >= N) return;
    setCell((now) => (now && now[0] === r && now[1] === c ? now : [r, c]));
  }

  return (
    <figure className="cm-lattice">
      <svg
        viewBox={`0 0 ${N} ${N}`}
        role="img"
        aria-label={spec.caption}
        onPointerMove={onMove}
        onPointerDown={onMove}
        onPointerLeave={() => setCell(null)}
      >
        {Array.from({ length: N * N }, (_, i) => {
          const r = Math.floor(i / N);
          const c = i % N;
          const { value } = spec.read(r, c);
          return (
            <rect
              key={i}
              x={c + 0.03}
              y={r + 0.03}
              width={0.94}
              height={0.94}
              fill={value === null ? "#f5f8fb" : colour(value)}
            />
          );
        })}
        <rect x={col + 0.03} y={row + 0.03} width={0.94} height={0.94} fill={css(MAIZE)} />
        {spec.overlay && <Overlay kind={spec.overlay} />}
      </svg>
      <figcaption>{cell ? spec.read(row, col).text : spec.caption}</figcaption>
    </figure>
  );
}
