/** One row of the `news` table. Admins edit the row as it is stored. */
export type Story = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  content: string | null;
  link: string | null;
  /** Written out by the editor, and shown as written. */
  date: string;
  /** Seconds. Puts the stories in order; the form does not show it. */
  timestamp: number;
  image_url: string | null;
  images: string[] | null;
  category: string | null;
  featured: boolean | null;
  author: string | null;
};

export type Category = "all" | "reactors" | "controls" | "computing" | "general";

export const newestFirst = (stories: readonly Story[]) =>
  [...stories].sort((a, b) => b.timestamp - a.timestamp);

/** What the home page shows of them. */
export const latest = (stories: readonly Story[]) => newestFirst(stories).slice(0, 5);

/**
 * The year in the date as written, which is the one a reader sees: a story that is
 * entered late has the timestamp of the day it was entered.
 */
export const yearOf = (story: Story) =>
  Number(story.date.match(/\b(?:19|20)\d{2}\b/)?.[0]) ||
  new Date(story.timestamp * 1000).getUTCFullYear();

/** Splits a list into its years, newest first. */
export function byYear(stories: Story[]) {
  const years = new Map<number, Story[]>();
  for (const story of stories) {
    const year = yearOf(story);
    years.set(year, [...(years.get(year) ?? []), story]);
  }
  return [...years].sort(([a], [b]) => b - a);
}

export function matches(story: Story, category: Category, query: string) {
  if (category !== "all" && story.category !== category) return false;
  const wanted = query.trim().toLowerCase();
  return [story.title, story.excerpt, story.content, story.author, story.date].some((text) =>
    (text ?? "").toLowerCase().includes(wanted),
  );
}

export const countOf = (n: number) => `${n} ${n === 1 ? "article" : "articles"}`;

/**
 * Pictures drawn for white paper: logos, some of them transparent, and figures. The
 * table does not say which they are, so they are named here. Anything else is a photo.
 */
const ARTWORK = ["/software-datasets/", "06_05_2024-OHwangKwon"];
export const isArtwork = (src: string) => ARTWORK.some((part) => src.includes(part));
