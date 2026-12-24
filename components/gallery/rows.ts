// Splits photos into rows in which every photo keeps its own shape and all of
// them share one height, in the order given.

export type RowRules = {
  /** Width of the block, and the space between photos in a row. */
  width: number;
  gap: number;
  /** The row height to aim for, and the tallest a row may be. */
  target: number;
  tallest: number;
  /** Narrowest a photo may be, so that the caption under it stays readable. */
  narrowest: number;
  /**
   * The widest the block becomes with this split, when a stylesheet uses one split for a
   * range of widths. Every row then fills the block up to that width, and `narrowest`
   * gives way where the two cannot both be had. Without it, `narrowest` always holds.
   */
  fillsTo?: number;
};

export function rowHeight(ratios: number[], { width, gap, tallest }: RowRules) {
  const across = ratios.reduce((sum, ratio) => sum + ratio, 0);
  return Math.min(tallest, (width - gap * (ratios.length - 1)) / across);
}

/** What a row costs with a photo half as wide as `narrowest`. At twice `target` it costs 1. */
const SQUEEZED = 2;

/** A row counts as full when it is short by less than this part of it: 3px on the widest wall. */
const HAIR = 0.002;

type Split = {
  /** Width that the rows leave empty, as parts of a row. */
  empty: number;
  cost: number;
  /** Photos in the last row. */
  size: number;
};

/** Empty width is compared first, so no gain in height ever pays for it. */
const isBetter = (a: Split, b: Split) =>
  Math.abs(a.empty - b.empty) > 1e-9 ? a.empty < b.empty : a.cost < b.cost;

/**
 * How many photos go in each row. `ratios` are width over height.
 *
 * With `fillsTo`, only a gallery that cannot fill one row with all of its photos has a
 * row that is not full, and then it has only that row: any other row that is too short
 * can take in its neighbor.
 */
export function splitIntoRows(ratios: number[], rules: RowRules): number[] {
  const { width, gap, target, tallest, narrowest, fillsTo } = rules;
  // best[i]: the best way to lay out the first i photos.
  const best: Split[] = [{ empty: 0, cost: 0, size: 0 }];
  for (let end = 1; end <= ratios.length; end++) {
    let across = 0;
    let slimmest = Infinity;
    for (let size = 1; size <= end; size++) {
      const ratio = ratios[end - size];
      across += ratio;
      slimmest = Math.min(slimmest, ratio);
      const gaps = gap * (size - 1);
      const height = Math.min(tallest, (width - gaps) / across);
      // How many times too narrow the slimmest photo is, without limit, so that no number
      // of rows saved pays for photos the size of a stamp.
      const squeeze = size > 1 ? Math.max(0, narrowest / (slimmest * height) - 1) : 0;
      if (height <= 0 || (squeeze && !fillsTo)) break;

      const before = best[end - size];
      const empty = 1 - (tallest * across + gaps) / (fillsTo ?? width);
      const split = {
        empty: before.empty + (empty > HAIR ? empty : 0),
        cost: before.cost + (height / target - 1) ** 2 + SQUEEZED * squeeze,
        size,
      };
      if (!best[end] || isBetter(split, best[end])) best[end] = split;
    }
  }
  const sizes: number[] = [];
  for (let end = ratios.length; end > 0; end -= best[end].size) sizes.unshift(best[end].size);
  return sizes;
}
