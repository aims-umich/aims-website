import { type RowRules, splitIntoRows } from "./rows.ts";

export type Size = { width: number; height: number };

/** A photo as it is stored. */
export type GalleryItem = {
  id: string;
  src: string;
  title: string | null;
  url: string | null;
  is_homepage: boolean | null;
};

/** A photo as the wall and the viewer show it, here and on the home page. */
export type Photo = Size & {
  id: string;
  src: string;
  caption: string;
  alt: string;
  url?: string | null;
};

export type GalleryPhoto = { item: GalleryItem; size: Size | null };

/** The most common shape in the gallery, for a photo that is not measured yet. */
export const TYPICAL: Size = { width: 1600, height: 1200 };

/** Tallest a photo may be in a row, in pixels. gallery.css holds the photos to it. */
export const TALLEST = 620;

const GAP = 20;

/**
 * Rows of whole photos fill the width at any size, because each photo grows by its own
 * ratio. Only where a row ends depends on the window, so that is worked out for four
 * ranges of windows and the stylesheet picks one. No script has to measure the page.
 *
 * `from` is the window at which gallery.css starts to use a split, up to the next one.
 * `fillsTo` is the width of the wall at the end of that range. Below the first, on
 * phones, every photo has a row of its own.
 */
export const WALLS = {
  small: { from: 620, width: 640, target: 280, narrowest: 200, fillsTo: 802 },
  medium: { from: 860, width: 860, target: 320, narrowest: 190, fillsTo: 1007 },
  wide: { from: 1080, width: 1300, target: 400, narrowest: 210, fillsTo: 1400 },
  widest: { from: 1500, width: 1700, target: 440, narrowest: 230, fillsTo: 1760 },
} satisfies Record<string, Omit<RowRules, "gap" | "tallest"> & { from: number }>;

export type Wall = keyof typeof WALLS;

/** For every photo, the walls on which it is the last of its row, as "wide widest". */
export function rowEnds(ratios: number[]): string[] {
  const ends = ratios.map((): Wall[] => []);
  for (const wall of Object.keys(WALLS) as Wall[]) {
    let end = -1;
    for (const size of splitIntoRows(ratios, { ...WALLS[wall], gap: GAP, tallest: TALLEST })) {
      end += size;
      ends[end].push(wall);
    }
  }
  return ends.map((walls) => walls.join(" "));
}
