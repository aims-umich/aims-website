import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/seo";
import { getMembers } from "@/lib/supabase/actions/members";
import { getNews } from "@/lib/supabase/actions/news";

const BASE = siteConfig.url;

/** Static routes with hand-tuned priority. The home page is the primary entry point. */
const staticRoutes: Array<{
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}> = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" },
  { path: "/research", priority: 0.9, changeFrequency: "monthly" },
  { path: "/research/reactors", priority: 0.7, changeFrequency: "monthly" },
  { path: "/research/controls", priority: 0.7, changeFrequency: "monthly" },
  { path: "/research/computing", priority: 0.7, changeFrequency: "monthly" },
  { path: "/research/software-datasets", priority: 0.7, changeFrequency: "monthly" },
  { path: "/members", priority: 0.8, changeFrequency: "monthly" },
  { path: "/news", priority: 0.8, changeFrequency: "weekly" },
  { path: "/culture", priority: 0.6, changeFrequency: "yearly" },
  { path: "/teaching", priority: 0.6, changeFrequency: "yearly" },
  { path: "/gallery", priority: 0.4, changeFrequency: "monthly" },
];

/**
 * The members and the news, for the URLs of their pages. A read that fails throws, so that
 * the last whole sitemap stays instead of one without them.
 */
async function getDynamicEntries(): Promise<MetadataRoute.Sitemap> {
  const [members, news] = await Promise.all([getMembers(), getNews()]);

  const memberEntries: MetadataRoute.Sitemap = members
    .filter((m) => Boolean(m?.slug))
    .map((m) => ({
      url: `${BASE}/members/${m.slug}`,
      changeFrequency: "yearly",
      priority: 0.5,
    }));

  const newsEntries: MetadataRoute.Sitemap = news
    .filter((n) => Boolean(n?.slug))
    .map((n) => ({
      url: `${BASE}/news/${n.slug}`,
      lastModified: n.date ? new Date(n.date) : undefined,
      changeFrequency: "yearly",
      priority: 0.5,
    }));

  return [...memberEntries, ...newsEntries];
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: route.path === "/" ? `${BASE}` : `${BASE}${route.path}`,
    lastModified: now,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  return [...staticEntries, ...(await getDynamicEntries())];
}
