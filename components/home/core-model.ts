// One description of the core, used by the hero and by the Reactors schematic.
//
// Proportions are measured from the lab's own cross-sections of a heat-pipe
// microreactor: public/controls/IntelligentControl.jpg (inset) and
// public/research-directory/reactors/reactors-3.jpg (the labelled section).
// Lengths are in assembly pitches. The power map is an illustration of the
// right shape and sign, not a calculation.

export const CORE = {
  /** Assembly rings around the central one. */
  rings: 4,
  pinPitch: 0.158,
  fuelRadius: 0.053,
  pipeRadius: 0.047,
  rodRadius: 0.095,
  drums: 12,
  drumOrbit: 5.27,
  drumRadius: 1.03,
  /** The absorber covers this much of the drum on each side of its center line. */
  absorberHalf: Math.PI / 3,
  absorberDepth: 0.085,
  reflectorRadius: 6.66,
  containerRadius: 7.2,
};

export type Assembly = { x: number; y: number; rod: boolean };

/** Flat-topped hexagonal assemblies; seven hold a shutdown rod position. */
export const assemblies: Assembly[] = (() => {
  const n = CORE.rings;
  const cells: Assembly[] = [];
  for (let q = -n; q <= n; q++)
    for (let r = Math.max(-n, -q - n); r <= Math.min(n, -q + n); r++) {
      const ring = Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r));
      const even = q % 2 === 0 && r % 2 === 0;
      cells.push({ x: (Math.sqrt(3) / 2) * q, y: r + q / 2, rod: even && ring <= 2 });
    }
  return cells;
})();

/** Pin sites in one assembly. Heat pipes take every third site; the rest hold fuel. */
export const pinSites = (() => {
  const sites: { x: number; y: number; ring: number; pipe: boolean }[] = [];
  for (let q = -3; q <= 3; q++)
    for (let r = Math.max(-3, -q - 3); r <= Math.min(3, -q + 3); r++)
      sites.push({
        x: (q + r / 2) * CORE.pinPitch,
        y: (Math.sqrt(3) / 2) * r * CORE.pinPitch,
        ring: Math.max(Math.abs(q), Math.abs(r), Math.abs(q + r)),
        pipe: (q - r) % 3 === 0,
      });
  return sites;
})();

/** The stepped outline of the core, which the reflector follows. */
export const coreOutline: [number, number][] = (() => {
  const key = (p: [number, number]) => `${Math.round(p[0] * 1e3)},${Math.round(p[1] * 1e3)}`;
  const r = 1 / Math.sqrt(3);
  const next = new Map<string, [number, number]>();
  const start = new Map<string, [number, number]>();
  for (const cell of assemblies) {
    const corner = (k: number): [number, number] => [
      cell.x + r * Math.cos((k * Math.PI) / 3),
      cell.y + r * Math.sin((k * Math.PI) / 3),
    ];
    for (let k = 0; k < 6; k++) {
      const a = corner(k);
      const b = corner(k + 1);
      // An edge shared by two assemblies is met once in each direction.
      if (key(next.get(key(b)) ?? [9e9, 9e9]) === key(a)) next.delete(key(b));
      else next.set(key(a), b);
      start.set(key(a), a);
    }
  }
  const first = next.keys().next().value as string;
  const outline: [number, number][] = [];
  let at = first;
  do {
    outline.push(start.get(at)!);
    at = key(next.get(at)!);
  } while (at !== first && outline.length < 400);
  return outline;
})();

export const drumPosition = (k: number) => ((k + 0.5) / CORE.drums) * Math.PI * 2;

/**
 * Direction the absorber faces, in the plane of the section. `turn` is 0 when
 * it faces the core and PI when it faces away. Neighbors turn in opposite
 * directions, which keeps the core symmetric.
 */
export const absorberFacing = (k: number, turn: number) =>
  drumPosition(k) + Math.PI + (k % 2 === 0 ? turn : -turn);

/** Share of a drum's absorber that is worth something to the core: 1 facing in, 0 facing out. */
export const insertion = (turn: number) => (1 + Math.cos(turn)) / 2;

export const POWER = {
  /** Where the fundamental shape would reach zero, outside the core edge. */
  extrapolated: 6.1,
  /** Strength and reach of the dip in front of an inserted absorber. */
  dip: 0.85,
  reach: 2.1,
};

/** Radial shape with every absorber facing away: the fundamental mode of a cylinder, J0. */
export function shapeAt(x: number, y: number) {
  const z = (2.405 * Math.hypot(x, y)) / POWER.extrapolated;
  const u = (z * z) / 4;
  return 1 - u + (u * u) / 4 - (u * u * u) / 36 + (u * u * u * u) / 576;
}

/** How much the inserted absorbers depress the fuel at a point. */
export function dipAt(x: number, y: number, inserted: (k: number) => number) {
  let dip = 0;
  for (let k = 0; k < CORE.drums; k++) {
    const a = drumPosition(k);
    const dx = x - Math.cos(a) * CORE.drumOrbit;
    const dy = y - Math.sin(a) * CORE.drumOrbit;
    dip += inserted(k) * Math.exp(-(dx * dx + dy * dy) / (2 * POWER.reach ** 2));
  }
  return POWER.dip * dip;
}

/**
 * Relative power at a point, where 1 is the center of the core with every
 * absorber facing away. An absorber turned toward the core removes reactivity,
 * so it lowers the whole map, and most of all the fuel in front of it.
 */
export function relativePower(x: number, y: number, inserted: (k: number) => number) {
  let mean = 0;
  for (let k = 0; k < CORE.drums; k++) mean += inserted(k) / CORE.drums;
  return (1 - mean) * shapeAt(x, y) * Math.exp(-dipAt(x, y, inserted));
}

/** Colors for relative power, low to high, as sRGB. */
export const RAMP = [
  [9, 48, 92],
  [14, 84, 158],
  [47, 134, 219],
  [150, 203, 250],
  [255, 255, 255],
];

export function ramp(v: number, alpha = 1) {
  const p = Math.min(0.9999, Math.max(0, v)) * (RAMP.length - 1);
  const k = Math.floor(p);
  const u = p - k;
  const c = RAMP[k].map((a, j) => Math.round(a + (RAMP[k + 1][j] - a) * u));
  return `rgba(${c[0]},${c[1]},${c[2]},${alpha})`;
}

/** The same colors as a CSS gradient, for legends. */
export const rampGradient = `linear-gradient(to right, ${RAMP.map((c) => `rgb(${c.join(" ")})`).join(", ")})`;
