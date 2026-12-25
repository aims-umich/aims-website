// Where a story stands among the others. Pure: `npm test` loads it without a bundler.

const MONTHS = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

const DAY = 24 * 60 * 60;

/**
 * Noon UTC, in seconds, of a date written like "January 24, 2025", "Jan 24 2025" or
 * "January 2025". Null for anything else: the date of a story is free text.
 */
export function writtenDay(date: string): number | null {
  const found = date.trim().match(/^([A-Za-z]{3,})\.?\s+(?:(\d{1,2})(?:st|nd|rd|th)?,?\s+)?(\d{4})$/);
  if (!found) return null;
  const month = MONTHS.findIndex((name) => name.startsWith(found[1].toLowerCase()));
  if (month < 0) return null;
  const day = Number(found[2] ?? 1);
  const at = new Date(Date.UTC(Number(found[3]), month, day, 12));
  // "February 31" would roll over into March.
  if (at.getUTCMonth() !== month || at.getUTCDate() !== day) return null;
  return at.getTime() / 1000;
}

/**
 * The timestamp to store with a story, which is what puts the stories in order. The form
 * sets it to the moment of entry. That is right for a story of today and wrong for one
 * entered late, which would stand first on the site under an old date. So a timestamp
 * more than a day and a half from the written date gives way to the date.
 */
export function orderOf(date: unknown, timestamp: unknown): number {
  const entered =
    typeof timestamp === "number" && Number.isFinite(timestamp)
      ? timestamp
      : Math.floor(Date.now() / 1000);
  const day = typeof date === "string" ? writtenDay(date) : null;
  return day !== null && Math.abs(entered - day) > 1.5 * DAY ? day : entered;
}
