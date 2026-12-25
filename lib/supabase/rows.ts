// What the public pages take out of a whole table. Pure: `npm test` loads it without a
// bundler. The rows arrive in the order that content.ts asks the database for, and every
// selection keeps it.

type Row = Record<string, any>;

/** The one row with this slug. Null when there is none, or when two share it. */
export function bySlug(rows: Row[], slug: string): any {
  const found = rows.filter((row) => row.slug === slug);
  return found.length === 1 ? found[0] : null;
}

export const inGroup = (rows: Row[], group: string): any[] =>
  rows.filter((row) => row.group_name === group);

/** The photos an admin flagged "show on homepage". */
export const flagged = (photos: Row[]): any[] =>
  photos.filter((photo) => photo.is_homepage === true);

/** How many photos the home page shows when none are flagged for it. */
const HOMEPAGE_FALLBACK_COUNT = 8;

/**
 * As Postgres sorts `created_at desc`: a row without a time comes first. The times are
 * compared as text, because they are all written alike and a Date would drop the microseconds.
 */
function newestFirst(a: Row, b: Row): number {
  if (a.created_at === b.created_at) return 0;
  if (a.created_at === null) return -1;
  if (b.created_at === null) return 1;
  return a.created_at < b.created_at ? 1 : -1;
}

/**
 * Photos for the home page gallery: the flagged ones. If none are flagged, the newest
 * photos from the full gallery are shown instead, so the section is never empty.
 */
export function homepagePhotos(photos: Row[]): any[] {
  const chosen = flagged(photos);
  return chosen.length > 0
    ? chosen
    : [...photos].sort(newestFirst).slice(0, HOMEPAGE_FALLBACK_COUNT);
}
