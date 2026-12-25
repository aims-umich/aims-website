// Which part of a cover photo stays in view when it is cropped to the wide head of a
// profile. Stored in the column `cover_focus` as two percentages, such as "50% 30%", and
// used as the CSS `object-position` of the photo. Pure, so that the profile, the admins'
// form and a picker in the browser read and write it the same way.

/** From the left and from the top, 0 to 100. */
export type CoverFocus = { x: number; y: number };

/** A little above the middle: faces and horizons are there in most photos. */
export const DEFAULT_COVER_FOCUS: CoverFocus = { x: 50, y: 42 };

const PERCENT = String.raw`(\d{1,3}(?:\.\d+)?)%`;
const STORED = new RegExp(`^\\s*${PERCENT}\\s+${PERCENT}\\s*$`);

/** The stored text as a point, or null when it is not exactly two percentages from 0 to 100. */
export function parseCoverFocus(stored: unknown): CoverFocus | null {
  const found = typeof stored === "string" ? STORED.exec(stored) : null;
  if (!found) return null;
  const [x, y] = [Number(found[1]), Number(found[2])];
  return x <= 100 && y <= 100 ? { x, y } : null;
}

const toPercent = (value: number) => `${Math.round(Math.min(100, Math.max(0, value)))}%`;

/** A point as it is stored: whole percentages, and never outside the photo. */
export const formatCoverFocus = ({ x, y }: CoverFocus) => `${toPercent(x)} ${toPercent(y)}`;

/**
 * The `object-position` for a stored value. It ends up in a style attribute, so only a
 * value that was read as two numbers gets there; anything else gives the default.
 */
export const coverPosition = (stored: unknown) =>
  formatCoverFocus(parseCoverFocus(stored) ?? DEFAULT_COVER_FOCUS);
