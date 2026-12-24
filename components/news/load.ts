import { cache } from "react";
import { newsItems } from "@/data/news";
import { getNews, getNewsItemBySlug } from "@/lib/supabase/actions/news";
import { newestFirst, type Story } from "./stories";

/** The stories the site started with, for when the database cannot be read. */
const fallback = (): Story[] =>
  newsItems.map(({ imageUrl, images = [], link = "", ...item }) => ({
    ...item,
    link,
    images,
    image_url: imageUrl,
  }));

/** The page and its metadata ask for the same story; it is read once per request. */
export const getStory = cache(async (slug: string): Promise<Story | null> => {
  const stored: Story | null = await getNewsItemBySlug(slug);
  return stored ?? fallback().find((story) => story.slug === slug) ?? null;
});

/** Every story, newest first. */
export async function getStories(): Promise<Story[]> {
  const stored: Story[] = await getNews();
  return newestFirst(stored.length > 0 ? stored : fallback());
}
