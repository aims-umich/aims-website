import type { Metadata } from "next";
import { getStory } from "@/components/news/load";
import { pageMetadata, toDescription } from "@/lib/seo";

interface NewsArticleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getStory(slug);

  if (!article) {
    return {
      title: "Article Not Found",
      robots: { index: false, follow: true },
    };
  }

  const excerpt = (article.excerpt || article.content || "").trim();
  const description = excerpt
    ? toDescription(excerpt)
    : `${article.title} - news from the AIMS Lab at the University of Michigan.`;
  const image = article.image_url;

  return pageMetadata({
    title: article.title,
    description,
    path: `/news/${slug}`,
    image: image && image.startsWith("/") ? image : undefined,
  });
}

export default function NewsArticleLayout({ children }: NewsArticleLayoutProps) {
  return children;
}
