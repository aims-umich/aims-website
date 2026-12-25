import { cache } from "react";
import { newsItems } from "@/data/news";
import { getNews } from "@/lib/supabase/actions/news";
import { newestFirst, type Story } from "./stories";

/** The stories the site started with, for a table with nothing in it yet. */
const fallback = (): Story[] =>
  newsItems.map(({ imageUrl, images = [], link = "", ...item }) => ({
    ...item,
    link,
    images,
    image_url: imageUrl,
  }));

/** Every story, newest first. */
export async function getStories(): Promise<Story[]> {
  const stored: Story[] = await getNews();
  return newestFirst(stored.length > 0 ? stored : fallback());
}

/** Null when there is no such story. The page and its metadata ask for the same one. */
export const getStory = cache(
  async (slug: string): Promise<Story | null> =>
    (await getStories()).find((story) => story.slug === slug) ?? null,
);
