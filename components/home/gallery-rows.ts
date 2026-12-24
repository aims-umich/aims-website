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
};

export function rowHeight(ratios: number[], { width, gap, tallest }: RowRules) {
  const across = ratios.reduce((sum, ratio) => sum + ratio, 0);
  return Math.min(tallest, (width - gap * (ratios.length - 1)) / across);
}

/** How many photos go in each row. `ratios` are width over height. */
export function splitIntoRows(ratios: number[], rules: RowRules): number[] {
  // best[i]: the lowest cost of laying out the first i photos, and the size of the last row.
  const best: { cost: number; size: number }[] = [{ cost: 0, size: 0 }];
  for (let end = 1; end <= ratios.length; end++) {
    best[end] = { cost: Infinity, size: 1 };
    for (let size = 1; size <= end; size++) {
      const row = ratios.slice(end - size, end);
      const height = rowHeight(row, rules);
      if (size > 1 && Math.min(...row) * height < rules.narrowest) break;
      const cost = best[end - size].cost + (height / rules.target - 1) ** 2;
      if (cost < best[end].cost) best[end] = { cost, size };
    }
  }
  const sizes: number[] = [];
  for (let end = ratios.length; end > 0; end -= best[end].size) sizes.unshift(best[end].size);
  return sizes;
}
