import { memo } from "react";
import {
  DRUMS,
  DRUM_RADIUS,
  FUEL,
  PLATE_HALF_ANGLE,
  VESSEL_RADIUS,
  solveAt,
  turnsFor,
} from "./physics";
import {
  CELL_R,
  DECK_Z,
  DRUM_Z,
  INK,
  INK_FLIP,
  MAIZE,
  SIN_E,
  VIEW,
  cellTop,
  css,
  px,
  ramp,
  sx,
  sy,
} from "./view";

const VIEW_BOX = `${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`;

/** The bearing scale on the floor around the core, with a cursor at the bearing in use. */
export function BearingScale({ bearing }: { bearing: number | null }) {
  const ticks = Array.from({ length: 72 }, (_, i) => i * 5);
  return (
    <svg className="cm-core-layer" viewBox={VIEW_BOX} aria-hidden="true">
      <g stroke="#00274c" strokeWidth={0.02}>
        {ticks.map((deg) => {
          const a = (deg * Math.PI) / 180;
          const major = deg % 30 === 0;
          const r1 = 8.78;
          const r2 = major ? 9.12 : 8.92;
          return (
            <line
              key={deg}
              x1={sx(Math.sin(a) * r1)}
              y1={sy(Math.cos(a) * r1, 0)}
              x2={sx(Math.sin(a) * r2)}
              y2={sy(Math.cos(a) * r2, 0)}
              opacity={major ? 0.75 : 0.32}
            />
          );
        })}
      </g>
      <g className="cm-core-bearings" textAnchor="middle" fill="#3f5c7a">
        {ticks
          .filter((deg) => deg % 30 === 0)
          .map((deg) => {
            const a = (deg * Math.PI) / 180;
            return (
              <text key={deg} data-minor={deg % 90 !== 0 || undefined} x={sx(Math.sin(a) * 9.6)} y={px(sy(Math.cos(a) * 9.6, 0) + 0.09)}>
                {deg}&deg;
              </text>
            );
          })}
      </g>
      {bearing !== null && (
        <ellipse
          cx={sx(Math.sin(bearing) * 8.95)}
          cy={sy(Math.cos(bearing) * 8.95, 0)}
          rx={0.17}
          ry={px(0.17 * SIN_E)}
          fill="#00274c"
        />
      )}
    </svg>
  );
}

function arc(cx: number, cy: number, z: number, r: number, from: number, to: number) {
  const steps = 14;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = from + ((to - from) * i) / steps;
    return `${sx(cx + Math.sin(a) * r)},${sy(cy + Math.cos(a) * r, z)}`;
  });
}

function Drum({ x, y, facing }: { x: number; y: number; facing: number }) {
  const r = DRUM_RADIUS;
  const from = facing - PLATE_HALF_ANGLE;
  const to = facing + PLATE_HALF_ANGLE;
  const plate = [
    ...arc(x, y, DRUM_Z, r, from, to),
    ...arc(x, y, DRUM_Z, r * 0.8, to, from),
  ].join(" ");

  // The part of the plate's outer wall that faces the viewer (bearings 90 to 270 degrees).
  const walls: string[] = [];
  for (const turn of [-Math.PI * 2, 0, Math.PI * 2]) {
    const a = Math.max(from + turn, Math.PI / 2);
    const b = Math.min(to + turn, (Math.PI * 3) / 2);
    if (b > a) {
      walls.push([...arc(x, y, DRUM_Z, r, a, b), ...arc(x, y, DECK_Z, r, b, a)].join(" "));
    }
  }

  const topY = sy(y, DRUM_Z);
  const baseY = sy(y, DECK_Z);
  return (
    <g>
      <path
        d={`M${sx(x - r)} ${topY}V${baseY}A${r} ${px(r * SIN_E)} 0 0 0 ${sx(x + r)} ${baseY}V${topY}Z`}
        fill="#cbd8e4"
      />
      {walls.map((points) => (
        <polygon key={points} points={points} fill="#001b36" />
      ))}
      <ellipse cx={sx(x)} cy={topY} rx={r} ry={px(r * SIN_E)} fill="#f7fafc" stroke="#9fb4c8" strokeWidth={0.02} />
      <polygon points={plate} fill="#00274c" />
      <circle cx={sx(x)} cy={topY} r={0.07} fill="#00274c" />
    </g>
  );
}

const HEX = Array.from({ length: 6 }, (_, i) => {
  const a = (i * Math.PI) / 3;
  return [Math.sin(a) * CELL_R, Math.cos(a) * CELL_R] as const;
});

function FuelCell({ x, y, power, hot }: { x: number; y: number; power: number; hot: boolean }) {
  const top = cellTop(power);
  const colour = hot ? MAIZE : ramp(power);
  const at = (i: number, z: number) => `${sx(x + HEX[i][0])},${sy(y + HEX[i][1], z)}`;
  return (
    <g>
      <polygon points={[at(2, top), at(3, top), at(3, DECK_Z), at(2, DECK_Z)].join(" ")} fill={css(colour, 0.8)} />
      <polygon points={[at(3, top), at(4, top), at(4, DECK_Z), at(3, DECK_Z)].join(" ")} fill={css(colour, 0.9)} />
      <polygon points={HEX.map((_, i) => at(i, top)).join(" ")} fill={css(colour)} />
      <text
        className="cm-core-value"
        transform={`translate(${sx(x)} ${px(sy(y, top) + 0.095)}) scale(1 0.82)`}
        textAnchor="middle"
        fill={!hot && power > INK_FLIP ? "#fff" : INK}
      >
        {power.toFixed(2)}
      </text>
    </g>
  );
}

/** The core as a still drawing: first paint, reduced motion, and no-WebGL all use it. */
export const CoreDrawing = memo(function CoreDrawing({ bearing }: { bearing: number | null }) {
  const model = solveAt(bearing);
  const turns = turnsFor(bearing);
  const parts = [
    ...DRUMS.map((d, i) => ({
      y: d.y,
      node: <Drum key={`d${i}`} x={d.x} y={d.y} facing={d.bearing + Math.PI + turns[i]} />,
    })),
    ...FUEL.map((c, i) => ({
      y: c.y,
      node: (
        <FuelCell key={`c${i}`} x={c.x} y={c.y} power={model.power[i]} hot={i === model.hottest} />
      ),
    })),
  ].sort((a, b) => b.y - a.y);

  const R = VESSEL_RADIUS;
  const ry = px(R * SIN_E);
  const deckY = sy(0, DECK_Z);
  return (
    <svg className="cm-core-layer" viewBox={VIEW_BOX} aria-hidden="true">
      <path
        d={`M${-R} ${deckY}V0A${R} ${ry} 0 0 0 ${R} 0V${deckY}Z`}
        fill="#c3d2e0"
      />
      <ellipse cx={0} cy={deckY} rx={R} ry={ry} fill="#eef3f8" stroke="#b4c6d7" strokeWidth={0.02} />
      {DRUMS.map((d) => (
        <ellipse
          key={d.bearing}
          cx={sx(d.x)}
          cy={sy(d.y, DECK_Z)}
          rx={DRUM_RADIUS + 0.1}
          ry={px((DRUM_RADIUS + 0.1) * SIN_E)}
          fill="#b4c6d7"
        />
      ))}
      {parts.map((p) => p.node)}
    </svg>
  );
});
