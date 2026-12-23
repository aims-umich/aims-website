/*
 * One parallel projection shared by the static SVG and the WebGL scene, so the
 * drawing and the model land on the same pixels. All lengths are cell pitches.
 */

export const ELEVATION = (42 * Math.PI) / 180;
export const SIN_E = Math.sin(ELEVATION);
export const COS_E = Math.cos(ELEVATION);

/** Drawing window in screen units, origin at the centre of the core floor. */
export const VIEW = { x: -10, y: -6.95, w: 20, h: 13.7 };

export const DECK_Z = 0.4;
export const DRUM_Z = 1.02;
export const CELL_GAP = 0.055;
/** Corner radius of a cell, for a pitch of one across the flats. */
export const CELL_R = (1 - CELL_GAP) / Math.sqrt(3);

export const cellTop = (power: number) => 0.72 + power * 0.7;

export const px = (n: number) => Math.round(n * 100) / 100;

/** Plan (x, y) at height z to screen. */
export const sx = (x: number) => px(x);
export const sy = (y: number, z: number) => px(-(y * SIN_E + z * COS_E));

export const RAMP_MIN = 0.4;
export const RAMP_MAX = 1.5;

type RGB = [number, number, number];
const STOPS: RGB[] = [
  [240, 246, 251],
  [217, 230, 242],
  [180, 205, 228],
  [124, 164, 203],
  [48, 99, 153],
  [0, 39, 76],
];
export const MAIZE: RGB = [255, 203, 5];

export function ramp(power: number): RGB {
  const t = Math.min(1, Math.max(0, (power - RAMP_MIN) / (RAMP_MAX - RAMP_MIN)));
  const s = t * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(s));
  const f = s - i;
  return STOPS[i].map((v, c) => v + (STOPS[i + 1][c] - v) * f) as RGB;
}

export const css = (c: RGB, shade = 1) =>
  `rgb(${c.map((v) => Math.round(v * shade)).join(" ")})`;

/** Cells above this power carry white numerals, the rest carry INK. Measured on the lit model, both sides hold 4.5:1. */
export const INK_FLIP = 1.2;
export const INK = "#00060d";

export const RAMP_CSS = `linear-gradient(to right, ${STOPS.map((c) => css(c)).join(", ")})`;
