/*
 * One description of the reactor core, shared by the server-drawn SVG and the
 * WebGL scene so the two line up to the pixel when one replaces the other.
 *
 * Model space: x right, y away from the viewer, z up. Orthographic camera.
 * The core is illustrative. It is not a specific named design.
 */

export const VIEW = { width: 15.68, height: 10.08, centerZ: 0.1 } as const
export const ELEVATION = (37 * Math.PI) / 180
export const INITIAL_YAW = (11 * Math.PI) / 180

/** Share of drum travel: 0 is absorber facing the fuel, 1 is facing away. */
export const START_WITHDRAWAL = 0.18
export const REST_WITHDRAWAL = 0.84

const RINGS = 3
const PITCH = 1.3
export const HEX_RADIUS = (PITCH - 0.13) / Math.sqrt(3)

export const DRUM = { count: 12, radius: 1.06, inner: 0.72, orbit: 5.66, height: 1.2, sides: 18, absorberSides: 6 }
export const PLATE = { radius: 7.1, bottom: -0.55, sides: 12 }

export type Point = [number, number]

export const HEXES: Point[] = (() => {
  const out: Point[] = []
  for (let q = -RINGS; q <= RINGS; q++) {
    for (let r = -RINGS; r <= RINGS; r++) {
      if (Math.abs(q + r) > RINGS) continue
      out.push([PITCH * (q + r / 2), PITCH * (Math.sqrt(3) / 2) * r])
    }
  }
  return out
})()

export const DRUMS = Array.from({ length: DRUM.count }, (_, i) => {
  const bearing = (i / DRUM.count) * Math.PI * 2
  return { bearing, x: Math.cos(bearing) * DRUM.orbit, y: Math.sin(bearing) * DRUM.orbit }
})

export const drumAngle = (bearing: number, withdrawal: number) => bearing + Math.PI - withdrawal * Math.PI

/** Relative power of an assembly, 0 to 1. Inserted drums press the edge down hardest. */
export function relativePower(x: number, y: number, withdrawal: number) {
  const distance = Math.hypot(x, y) / (RINGS * PITCH)
  const steepness = 0.98 - 0.26 * withdrawal
  return (0.1 + 0.9 * withdrawal) * Math.cos(Math.min(distance * steepness, 1) * (Math.PI / 2))
}

export const columnHeight = (power: number) => 1.15 + 3.15 * power

/* Facet palette. Order matters: the shader indexes into it. */
export const INKS = [
  "topCold", "topWarm", "topHot",
  "sideLight", "sideMid", "sideDark",
  "drumTop", "absorberTop",
  "drumLight", "drumMid", "drumDark",
  "absorberLight", "absorberMid", "absorberDark",
  "plateTop",
  "plateLight", "plateMid", "plateDark",
] as const
export type Ink = (typeof INKS)[number]

/** The same object printed twice: once for the maize field, once for the blue. */
export const ON_MAIZE: Record<Ink, string> = {
  topCold: "#f5b900", topWarm: "#ffe48a", topHot: "#ffffff",
  sideLight: "#ffcb05", sideMid: "#e3a900", sideDark: "#00274c",
  drumTop: "#ffffff", absorberTop: "#00274c",
  drumLight: "#ffe48a", drumMid: "#eeb200", drumDark: "#00274c",
  absorberLight: "#1d4f7f", absorberMid: "#00274c", absorberDark: "#00274c",
  plateTop: "#f5b900",
  plateLight: "#ffffff", plateMid: "#00274c", plateDark: "#00274c",
}
export const ON_BLUE: Record<Ink, string> = {
  topCold: "#3f719f", topWarm: "#ffe48a", topHot: "#ffcb05",
  sideLight: "#ffffff", sideMid: "#7ea3c4", sideDark: "#1a4c7c",
  drumTop: "#a9c2d8", absorberTop: "#ffcb05",
  drumLight: "#ffffff", drumMid: "#5f8ab0", drumDark: "#1a4c7c",
  absorberLight: "#ffe48a", absorberMid: "#ffcb05", absorberDark: "#d99e00",
  plateTop: "#0d3a67",
  plateLight: "#ffffff", plateMid: "#5f8ab0", plateDark: "#1a4c7c",
}

export const HEAT_STEPS: Point = [0.12, 0.66]
export const LIGHT_BEARING = (207 * Math.PI) / 180
export const TONE_STEPS: Point = [-0.12, 0.58]

const tone = (bearing: number) => {
  const t = Math.cos(bearing - LIGHT_BEARING)
  return t > TONE_STEPS[1] ? 0 : t > TONE_STEPS[0] ? 1 : 2
}
const heatInk = (power: number): Ink =>
  power > HEAT_STEPS[1] ? "topHot" : power > HEAT_STEPS[0] ? "topWarm" : "topCold"

export type Facet = { ink: Ink; points: string }

/** Project the whole core to flat polygons, already sorted back to front. */
export function projectCore(withdrawal: number, yaw: number): Facet[] {
  const sinE = Math.sin(ELEVATION)
  const cosE = Math.cos(ELEVATION)
  const cosY = Math.cos(yaw)
  const sinY = Math.sin(yaw)
  const spin = ([x, y]: Point): Point => [x * cosY - y * sinY, x * sinY + y * cosY]
  const n = (v: number) => String(+v.toFixed(2) + 0)
  const screen = ([x, y]: Point, z: number) =>
    `${n(x + VIEW.width / 2)},${n(VIEW.height / 2 - (y * sinE + (z - VIEW.centerZ) * cosE))}`
  const polygon = (pts: Point[], z: number) => pts.map((p) => screen(p, z)).join(" ")

  /* A right prism on a regular polygon, drawn as its visible walls and lid. */
  const prism = (
    center: Point, radius: number, sides: number, turn: number, z0: number, z1: number,
    wall: (i: number, t: 0 | 1 | 2) => Ink, lid: Ink,
  ): Facet[] => {
    const corner = (i: number): Point => {
      const a = turn + (i / sides) * Math.PI * 2
      return [center[0] + Math.cos(a) * radius, center[1] + Math.sin(a) * radius]
    }
    const out: Facet[] = []
    for (let i = 0; i < sides; i++) {
      const bearing = turn + ((i + 0.5) / sides) * Math.PI * 2
      if (Math.sin(bearing) >= 0) continue
      const a = corner(i)
      const b = corner(i + 1)
      out.push({
        ink: wall(i, tone(bearing) as 0 | 1 | 2),
        points: [screen(a, z0), screen(b, z0), screen(b, z1), screen(a, z1)].join(" "),
      })
    }
    out.push({ ink: lid, points: polygon(Array.from({ length: sides }, (_, i) => corner(i)), z1) })
    return out
  }

  const facets = prism([0, 0], PLATE.radius, PLATE.sides, yaw + Math.PI / PLATE.sides, PLATE.bottom, 0,
    (_, t) => (["plateLight", "plateMid", "plateDark"] as const)[t], "plateTop")

  const solids: { depth: number; facets: Facet[] }[] = []

  for (const hex of HEXES) {
    const power = relativePower(hex[0], hex[1], withdrawal)
    const at = spin(hex)
    solids.push({
      depth: at[1],
      facets: prism(at, HEX_RADIUS, 6, yaw + Math.PI / 6, 0, columnHeight(power),
        (_, t) => (["sideLight", "sideMid", "sideDark"] as const)[t], heatInk(power)),
    })
  }

  for (const drum of DRUMS) {
    const at = spin([drum.x, drum.y])
    /* Side 0 starts at the edge of the absorber, so the arc is centred on the drum angle. */
    const turn = yaw + drumAngle(drum.bearing, withdrawal) - (DRUM.absorberSides / DRUM.sides) * Math.PI
    const body = prism(at, DRUM.radius, DRUM.sides, turn, 0, DRUM.height,
      (i, t) => i < DRUM.absorberSides
        ? (["absorberLight", "absorberMid", "absorberDark"] as const)[t]
        : (["drumLight", "drumMid", "drumDark"] as const)[t], "drumTop")
    const arc = (radius: number) => Array.from({ length: DRUM.absorberSides + 1 }, (_, i): Point => {
      const a = turn + (i / DRUM.sides) * Math.PI * 2
      return [at[0] + Math.cos(a) * radius, at[1] + Math.sin(a) * radius]
    })
    body.push({ ink: "absorberTop", points: polygon([...arc(DRUM.radius), ...arc(DRUM.inner).reverse()], DRUM.height) })
    solids.push({ depth: at[1], facets: body })
  }

  solids.sort((a, b) => b.depth - a.depth)
  return facets.concat(...solids.map((s) => s.facets))
}
