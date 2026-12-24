import { notFound } from "next/navigation";
import Article from "@/components/news/Article";
import { getStories, getStory } from "@/components/news/load";

export default async function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // Awaited before anything is sent, with no loading.tsx above: a 404 needs its status.
  const story = await getStory(slug);
  if (!story) notFound();
  return <Article story={story} stories={await getStories()} />;
}
