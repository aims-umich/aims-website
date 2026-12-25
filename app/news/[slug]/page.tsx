import { notFound } from "next/navigation";
import Article from "@/components/news/Article";
import { getStories, getStory } from "@/components/news/load";

/** Every story there is when the site is built. One added later is made on its first visit. */
export async function generateStaticParams() {
  return (await getStories()).map(({ slug }) => ({ slug }));
}

export default async function NewsArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  // With no loading.tsx above, because a 404 needs its status.
  const story = await getStory(slug);
  if (!story) notFound();
  return <Article story={story} stories={await getStories()} />;
}
