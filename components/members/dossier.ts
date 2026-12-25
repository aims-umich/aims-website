import { cache } from "react";
import type { StaticImageData } from "next/image";
import { coreValues } from "@/components/culture/content";
import { getStories } from "@/components/news/load";
import type { Story } from "@/components/news/stories";
import { readingOf, type ResearchItem, yearOf } from "@/components/research/directory/items";
import { getMembers } from "@/lib/supabase/actions/members";
import { getResearch } from "@/lib/supabase/actions/research";
import { authorshipOf, authorsOf, mentionOf } from "./matching";
import type { Member } from "./member";
import { orgData } from "./people-data";
import { type Place, placeOf } from "./place";

/** An item of the Research Directory, without its abstract: the PI wrote nearly all of them. */
export type DossierPaper = Pick<
  ResearchItem,
  "id" | "type" | "title" | "journal" | "group_name" | "image_url" | "doi"
> & {
  year: number | null;
  /** Its authors in their order. Those who are members have a profile to link to. */
  people: { name: string; slug: string | null }[];
  /** Where it can be read, and what the link says. */
  reading: { href: string; label: string } | null;
};

export type DossierStory = Pick<
  Story,
  "id" | "slug" | "title" | "excerpt" | "date" | "image_url" | "category"
>;

export type DossierQuote = {
  text: string;
  /** Their role on the Culture page. */
  role: string;
  portrait: StaticImageData;
  /** The core value they speak about. Its place on the Culture page is /culture#<id>. */
  value: { id: string; title: string };
};

/** Everything a member's page shows. */
export type Dossier = {
  member: Member;
  /** What they wrote, newest first. */
  papers: DossierPaper[];
  /** The stories that name them, newest first. */
  news: DossierStory[];
  /** Null for alumni and everybody else who is not in the lab's tree. */
  place: Place | null;
  /** Null for everybody who is not quoted on the Culture page. */
  quote: DossierQuote | null;
};

function quoteOf(slug: string): DossierQuote | null {
  for (const { id, title, testimonials } of coreValues) {
    const said = testimonials.find((testimonial) => testimonial.slug === slug);
    if (said) {
      const { text, role, portrait } = said;
      return { text, role, portrait, value: { id, title } };
    }
  }
  return null;
}

/**
 * A member with everything the rest of the site knows about them, or null when there is no
 * such member. For the server only. The page and its metadata can both ask: each source is
 * read once per request. The whole roster is read because a name in a headline counts only
 * when it is nobody else's.
 */
export const dossierOf = cache(async (slug: string): Promise<Dossier | null> => {
  const [roster, research, stories]: [Member[], ResearchItem[], Story[]] = await Promise.all([
    getMembers(),
    getResearch(),
    getStories(),
  ]);
  const member = roster.find((one) => one.slug === slug);
  if (!member) return null;

  const papers = research
    .flatMap((item): DossierPaper[] => {
      if (!authorshipOf(item.authors, member, roster)) return [];
      const { id, type, title, authors, journal, group_name, image_url, doi } = item;
      return [
        {
          id,
          type,
          title,
          journal,
          group_name,
          image_url,
          doi,
          people: authorsOf(authors, roster),
          year: yearOf(item),
          reading: readingOf(item),
        },
      ];
    })
    // Within a year they keep the order of the directory.
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0));

  const news = stories
    .filter((story) => mentionOf(story, member, roster) !== null)
    .map(({ id, slug, title, excerpt, date, image_url, category }) => ({
      id,
      slug,
      title,
      excerpt,
      date,
      image_url,
      category,
    }));

  return {
    member,
    papers,
    news,
    place: placeOf(slug, orgData.leaders, roster),
    quote: quoteOf(slug),
  };
});
