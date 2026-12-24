import type { Ref } from "react";
import { toVec3 } from "./where-places";

// The globe before the live one is ready: the same outline with its grid of
// latitude and longitude, seen from the same side.

const FACING = { lat: 26, lng: -66 };

const range = (from: number, to: number, step: number) =>
  Array.from({ length: Math.floor((to - from) / step) + 1 }, (_, i) => from + i * step);

/** The part of a line on the near side, as an SVG path on a circle of radius 100. */
function nearPath(points: [number, number][]) {
  const tilt = (FACING.lat * Math.PI) / 180;
  let path = "";
  let pen = "M";
  for (const [lat, lng] of points) {
    const [x, y, z] = toVec3(lat, lng - FACING.lng);
    const up = y * Math.cos(tilt) - z * Math.sin(tilt);
    if (y * Math.sin(tilt) + z * Math.cos(tilt) < 0) {
      pen = "M";
      continue;
    }
    path += `${pen}${(x * 100).toFixed(1)} ${(-up * 100).toFixed(1)}`;
    pen = "L";
  }
  return path;
}

const GRID = [
  ...range(-60, 60, 20).map((lat) =>
    nearPath(range(-180, 180, 6).map((lng) => [lat, lng + FACING.lng])),
  ),
  ...range(-180, 160, 20).map((lng) => nearPath(range(-80, 80, 5).map((lat) => [lat, lng]))),
].join("");

export default function WherePoster({ ref }: { ref: Ref<SVGSVGElement> }) {
  return (
    <svg ref={ref} viewBox="-100 -100 200 200" className="where-orb" aria-hidden>
      <defs>
        <radialGradient id="where-orb-light" cx="0.28" cy="0.24" r="0.86">
          <stop offset="0" stopColor="var(--color-navy)" />
          <stop offset="1" stopColor="var(--color-navy-abyss)" />
        </radialGradient>
      </defs>
      <circle r="99.6" fill="url(#where-orb-light)" />
      <path d={GRID} />
      <circle r="99.6" className="where-orb-edge" />
    </svg>
  );
}
