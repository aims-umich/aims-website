import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { rowEnds, TALLEST, type Wall, WALLS } from "./photos.ts";
import { rowHeight, type RowRules, splitIntoRows } from "./rows.ts";

const GAP = 20;
/** What may be missing from a full row, as HAIR in rows.ts: 3px on the widest wall. */
const TOLERANCE = 0.0021;

/** The shapes in the gallery on 2026-12-24, in the order of the page. */
const REAL = [
  1.3333, 1.837, 0.75, 1.3333, 1.7758, 1.3284, 1.7778, 0.75,
  0.75, 0.91, 1.548, 1.5595, 1.7089, 1.7778, 1.3333, 1.2391,
  1.498, 1.3333, 1.3333, 0.75, 1.2498, 1.5009, 1.3333, 0.7401,
  1.5142, 0.75, 1.5876, 1.3333, 1.3333, 1.3333, 1.3333, 0.75,
];

/** A phone held upright, a square and a panorama. */
const ADDED = [0.56, 1, 3];

const css = readFileSync(new URL("./gallery.css", import.meta.url), "utf8");

/** The width of the wall in a window: `--site-gutter` in app/globals.css, on both sides. */
const wallIn = (window: number) =>
  window - 2 * Math.max(Math.min(Math.max(20, window * 0.034), 56), (window - 1760) / 2);

const walls = Object.keys(WALLS) as Wall[];
const lastWindow = (wall: Wall) => {
  const next = walls[walls.indexOf(wall) + 1];
  return next ? WALLS[next].from - 0.02 : 2560;
};

/** Windows across the range of every wall, with both ends of it. */
const windows = walls.flatMap((wall) => {
  const from = WALLS[wall].from;
  const to = lastWindow(wall);
  return Array.from({ length: 6 }, (_, i) => ({ wall, window: from + ((to - from) * i) / 5 }));
});

type Row = { photos: number[]; height: number; fill: number };

/** The rows that gallery.css makes of the split for this window. */
function layOut(ratios: number[], { wall, window }: { wall: Wall; window: number }): Row[] {
  const width = wallIn(window);
  const rows: Row[] = [];
  let photos: number[] = [];
  rowEnds(ratios).forEach((ends, i) => {
    photos.push(ratios[i]);
    if (!ends.split(" ").includes(wall)) return;
    const height = rowHeight(photos, { ...WALLS[wall], width, gap: GAP, tallest: TALLEST });
    const across = photos.reduce((sum, ratio) => sum + ratio * height, 0);
    rows.push({ photos, height, fill: (across + GAP * (photos.length - 1)) / width });
    photos = [];
  });
  assert.equal(photos.length, 0, "the last photo ends the last row");
  return rows;
}

/** The one exception: even with every photo in one row, the wall would not be full. */
const isTooSmall = (ratios: number[], wall: Wall) =>
  ratios.reduce((sum, ratio) => sum + ratio, 0) * TALLEST + GAP * (ratios.length - 1) <
  WALLS[wall].fillsTo;

function check(ratios: number[], name: string) {
  for (const at of windows) {
    const rows = layOut(ratios, at);
    const where = `${name}, ${at.wall} at ${at.window}px`;
    assert.deepEqual(rows.flatMap((row) => row.photos), ratios, `${where}: every photo, in order`);
    for (const { photos, height } of rows) {
      assert.ok(height > 0 && height <= TALLEST, `${where}: ${height}px tall`);
      // Rows are never saved by making photos tiny.
      if (photos.length > 1) assert.ok(height >= 100, `${where}: ${photos} at ${height}px`);
    }
    if (isTooSmall(ratios, at.wall)) {
      assert.equal(rows.length, 1, `${where}: too few photos for one row stay in one row`);
    } else {
      for (const { photos, fill } of rows)
        assert.ok(Math.abs(fill - 1) <= TOLERANCE, `${where}: ${photos} fills ${fill}`);
    }
  }
}

/** The same "random" numbers in every run. */
function seeded(seed: number) {
  let state = seed;
  return () => (state = (state * 16807) % 2147483647) / 2147483647;
}

test("the gallery as it is", () => {
  for (const wall of walls) assert.ok(!isTooSmall(REAL, wall));
  check(REAL, "real");
});

test("the gallery without any one of its photos", () => {
  REAL.forEach((_, i) => check(REAL.toSpliced(i, 1), `without photo ${i + 1}`));
});

test("the gallery with a photo of any shape added anywhere", () => {
  for (const ratio of ADDED)
    for (let i = 0; i <= REAL.length; i++) check(REAL.toSpliced(i, 0, ratio), `${ratio} at ${i}`);
});

test("small galleries", () => {
  for (const count of [1, 2, 3, 5]) check(REAL.slice(0, count), `the first ${count}`);
  for (const ratio of ADDED) check([ratio], `only ${ratio}`);
  check([3, 0.56, 3], "a tall photo between panoramas");
  assert.deepEqual(rowEnds([]), []);
});

test("400 random galleries", () => {
  const random = seeded(7);
  for (let i = 0; i < 400; i++) {
    const count = 1 + Math.floor(random() * 40);
    // From half as wide as high to three times as wide, tall and wide ones equally often.
    const ratios = Array.from({ length: count }, () => 0.5 * 6 ** random());
    check(ratios, `random ${i}`);
  }
});

test("without `fillsTo`, no photo is narrower than `narrowest`", () => {
  const desktop: RowRules = { width: 1342, gap: GAP, target: 430, tallest: 560, narrowest: 210 };
  const phone: RowRules = { width: 350, gap: 0, target: 350, tallest: 480, narrowest: 350 };
  assert.ok(splitIntoRows(REAL, phone).every((size) => size === 1));
  let next = 0;
  for (const size of splitIntoRows(REAL, desktop)) {
    const row = REAL.slice(next, (next += size));
    if (size > 1) assert.ok(Math.min(...row) * rowHeight(row, desktop) >= desktop.narrowest);
  }
});

test("on phones, every photo of the gallery fills its row", () => {
  const tallest = Number(css.match(/max-width: calc\(var\(--ratio\) \* (\d+)px\)/)?.[1]);
  assert.ok(tallest > TALLEST, "the first height in gallery.css is that of phones");
  const fills = (ratio: number, window: number) => ratio * tallest >= wallIn(window);
  for (let window = 320; window < WALLS.small.from; window++)
    for (const ratio of REAL) assert.ok(fills(ratio, window), `${ratio} at ${window}px`);
  // One from a phone held upright does too, on every phone. Wider windows center it.
  for (let window = 320; window <= 480; window++) assert.ok(fills(0.56, window), `at ${window}px`);
});

test("gallery.css uses the same windows, height and gap", () => {
  for (const wall of walls) {
    const from = WALLS[wall].from;
    const to = wall === "widest" ? "" : ` and (max-width: ${lastWindow(wall)}px)`;
    const rule = `@media (min-width: ${from}px)${to} {\n  .life-row-end[data-walls~="${wall}"] {`;
    assert.ok(css.includes(rule), rule);
    // The wall is as wide as it gets at the end of the range, or in any wider window.
    assert.ok(wallIn(lastWindow(wall)) <= WALLS[wall].fillsTo, `${wall} fills to its end`);
  }
  assert.ok(css.includes(`max-width: calc(var(--ratio) * ${TALLEST}px)`));
  assert.ok(css.includes(`gap: 18px ${GAP}px`));
});
