/*
 * The core model behind the hero.
 *
 * A one-group neutron diffusion problem on a hexagonal lattice, solved by power
 * iteration. Fuel sits in the inner rings, reflector in the outer rings, and
 * each control drum adds absorption near wherever its absorber plate is facing.
 * The result is normalised so the average fuel cell reads 1.00, which is the
 * convention engineers use on a core map.
 *
 * It is an illustrative core: all lengths are in cell pitches and no real
 * reactor is represented.
 */

export const FUEL_RINGS = 5;
const REFLECTOR_RINGS = 3;
export const DRUM_COUNT = 12;
export const DRUM_RADIUS = 1.27;
export const DRUM_ORBIT = 6.78;
export const VESSEL_RADIUS = 8.42;
/** Half-angle of the absorber plate on each drum, in radians. */
export const PLATE_HALF_ANGLE = Math.PI / 3;

const ROW = Math.sqrt(3) / 2;

export type Cell = {
  q: number;
  r: number;
  /** Plan position in cell pitches. +y is away from the viewer. */
  x: number;
  y: number;
  ring: number;
};

function ringOf(q: number, r: number) {
  return (Math.abs(q) + Math.abs(r) + Math.abs(q + r)) / 2;
}

const NODES: Cell[] = [];
{
  const n = FUEL_RINGS + REFLECTOR_RINGS;
  for (let r = -n; r <= n; r++) {
    for (let q = -n; q <= n; q++) {
      const ring = ringOf(q, r);
      if (ring > n) continue;
      NODES.push({ q, r, x: q + r / 2, y: -r * ROW, ring });
    }
  }
}

const INDEX = new Map(NODES.map((c, i) => [`${c.q},${c.r}`, i]));
const STEPS = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, -1],
  [-1, 1],
];
const NEIGHBOURS = NODES.map((c) =>
  STEPS.map(([dq, dr]) => INDEX.get(`${c.q + dq},${c.r + dr}`)).filter(
    (i): i is number => i !== undefined,
  ),
);

const FUEL_NODE_IDS = NODES.flatMap((c, i) => (c.ring <= FUEL_RINGS ? [i] : []));

/** Fuel cells, ordered back row to front row, which is also paint order. */
export const FUEL: Cell[] = FUEL_NODE_IDS.map((i) => NODES[i]);

/** Fuel loading by ring, strongest at the edge, which keeps the middle of the map from peaking. */
const RING_LOADING = [0.88, 0.88, 0.98, 1.12, 1.12, 1.26];

/** Inside the edge ring every third cell is loaded lighter. That is what gives the map its grain. */
function loading({ q, r, ring }: Cell) {
  const zone = RING_LOADING[ring];
  if (ring === FUEL_RINGS) return zone;
  return (((q - r) % 3) + 3) % 3 === 0 ? zone * 0.9 : zone * 1.03;
}

const COUPLING = 1;
const FUEL_ABSORPTION = 0.3;
const REFLECTOR_ABSORPTION = 0.05;
const PLATE_ABSORPTION = 2.6;

export type Drum = { bearing: number; x: number; y: number };

export const DRUMS: Drum[] = Array.from({ length: DRUM_COUNT }, (_, i) => {
  const bearing = ((i + 0.5) / DRUM_COUNT) * Math.PI * 2;
  return {
    bearing,
    x: Math.sin(bearing) * DRUM_ORBIT,
    y: Math.cos(bearing) * DRUM_ORBIT,
  };
});

/**
 * The one control rule. Drums on the chosen bearing turn their plates outward,
 * drums on the far side turn them inward. 0 is facing the fuel, PI is facing away.
 */
export function drumTurn(drum: Drum, bearing: number) {
  const c = (1 + Math.cos(drum.bearing - bearing)) / 2;
  return Math.PI * c * c * (3 - 2 * c);
}

export class CoreModel {
  private flux = new Float64Array(NODES.length).fill(1);
  private absorption = new Float64Array(NODES.length);
  private k = 1;
  /** Relative power per fuel cell, same order as FUEL. */
  readonly power = new Float64Array(FUEL.length).fill(1);
  hottest = 0;

  setDrums(turns: ArrayLike<number>) {
    const a = this.absorption;
    for (let i = 0; i < NODES.length; i++) {
      a[i] = NODES[i].ring <= FUEL_RINGS ? FUEL_ABSORPTION : REFLECTOR_ABSORPTION;
    }
    for (let d = 0; d < DRUMS.length; d++) {
      const drum = DRUMS[d];
      const facing = drum.bearing + Math.PI + turns[d];
      const px = drum.x + Math.sin(facing) * DRUM_RADIUS * 0.8;
      const py = drum.y + Math.cos(facing) * DRUM_RADIUS * 0.8;
      for (let i = 0; i < NODES.length; i++) {
        const n = NODES[i];
        if (n.ring <= FUEL_RINGS) continue;
        const d2 = (n.x - px) ** 2 + (n.y - py) ** 2;
        if (d2 < 5) a[i] += PLATE_ABSORPTION * Math.exp(-d2 / 0.8);
      }
    }
  }

  /** Runs `sweeps` power iterations from the current state. */
  solve(sweeps: number) {
    const { flux, absorption } = this;
    const source = new Float64Array(FUEL.length);
    for (let s = 0; s < sweeps; s++) {
      let before = 0;
      for (let f = 0; f < FUEL.length; f++) {
        source[f] = loading(FUEL[f]) * flux[FUEL_NODE_IDS[f]];
        before += source[f];
      }
      for (let inner = 0; inner < 3; inner++) {
        let f = 0;
        for (let i = 0; i < NODES.length; i++) {
          let gain = 0;
          if (NODES[i].ring <= FUEL_RINGS) gain = source[f++] / this.k;
          for (const j of NEIGHBOURS[i]) gain += COUPLING * flux[j];
          // Missing neighbours at the edge are vacuum: the full 6 stays in the loss term.
          flux[i] = gain / (6 * COUPLING + absorption[i]);
        }
      }
      let after = 0;
      for (let f = 0; f < FUEL.length; f++) {
        after += loading(FUEL[f]) * flux[FUEL_NODE_IDS[f]];
      }
      this.k *= after / before;
      const scale = FUEL.length / after;
      for (let i = 0; i < NODES.length; i++) flux[i] *= scale;
    }
    let max = 0;
    for (let f = 0; f < FUEL.length; f++) {
      const p = loading(FUEL[f]) * flux[FUEL_NODE_IDS[f]];
      this.power[f] = p;
      // The margin keeps rounding noise from choosing between symmetric cells.
      if (p > max + 1e-6) {
        max = p;
        this.hottest = f;
      }
    }
  }
}

/** `null` means every drum faces the fuel, the state the page opens in. */
export function turnsFor(bearing: number | null) {
  return DRUMS.map((d) => (bearing === null ? 0 : drumTurn(d, bearing)));
}

/** Converged map for settled drums. Used for the static drawing. */
export function solveAt(bearing: number | null) {
  const model = new CoreModel();
  model.setDrums(turnsFor(bearing));
  model.solve(400);
  return model;
}
