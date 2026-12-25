import Image from "next/image";
import Link from "next/link";
import { Fragment, type ReactNode } from "react";
import { isArtwork } from "@/components/news/stories";
import { More } from "@/components/ui/parts";
import { Frame, Plate, SmartLink } from "@/components/ui/primitives";
import type { DossierPaper, DossierStory } from "../dossier";
import { leadPapers } from "./papers";

/** How many stand on the page, and how many of those on a phone. The others open in place. */
const PAPERS = { most: 4, onPhone: 3 };
const STORIES = { most: 4, onPhone: 2 };

/**
 * The rest of a list. On a phone it begins with the last of those that stand on the page
 * elsewhere, so there are two counts, and with nothing else in it, it is there only.
 */
function Rest({
  count,
  onPhone,
  one,
  many,
  children,
}: {
  count: number;
  onPhone: number;
  one: string;
  many: string;
  children: ReactNode;
}) {
  if (onPhone === 0) return null;
  const words = (n: number) => `${n} more ${n === 1 ? one : many}`;
  return (
    <div className={`member-rest ${count === 0 ? "member-phone-only" : ""}`}>
      <More
        wide
        label={
          <>
            <span className="member-wide-only">{words(count)}</span>
            <span className="member-phone-only">{words(onPhone)}</span>
          </>
        }
      >
        {children}
      </More>
    </div>
  );
}

const sourceOf = ({ journal, year }: DossierPaper) => [journal, year].filter(Boolean).join(", ");

function Title({ paper }: { paper: DossierPaper }) {
  const href = paper.reading?.href ?? (paper.doi ? `https://doi.org/${paper.doi}` : null);
  return href ? <SmartLink href={href}>{paper.title}</SmartLink> : paper.title;
}

/** Who wrote it. The member of this page stands out, and the others link to their profiles. */
function Authors({ people, slug: own }: { people: DossierPaper["people"]; slug: string }) {
  if (people.length === 0) return null;
  return (
    <p className="member-authors">
      {people.map(({ name, slug }, i) => (
        <Fragment key={i}>
          {i > 0 && ", "}
          {slug === own ? (
            <strong>{name}</strong>
          ) : slug ? (
            <Link href={`/members/${slug}`}>{name}</Link>
          ) : (
            name
          )}
        </Fragment>
      ))}
    </p>
  );
}

/** Four papers are one large figure and three beside it; fewer share the width. */
export function Publications({ papers, slug }: { papers: DossierPaper[]; slug: string }) {
  const { shown, others } = leadPapers(papers, slug, PAPERS.most);
  const last = shown.slice(PAPERS.onPhone);

  const inList = (paper: DossierPaper, className?: string) => (
    <li key={paper.id} className={className}>
      <h3 className="member-small-title">
        <Title paper={paper} />
      </h3>
      <p className="ui-caption member-source">{sourceOf(paper)}</p>
    </li>
  );
  return (
    <>
      <ul className="member-papers" data-count={shown.length}>
        {shown.map((paper, i) => {
          const large = shown.length < PAPERS.most || i === 0;
          return (
            <li
              key={paper.id}
              data-large={large || undefined}
              className={last.includes(paper) ? "member-wide-only" : undefined}
            >
              {paper.image_url && (
                <Plate className="member-picture">
                  <Image
                    src={paper.image_url}
                    alt=""
                    fill
                    sizes={large ? "(min-width: 960px) 45vw, 100vw" : "200px"}
                  />
                </Plate>
              )}
              <div>
                <h3 className={large ? "ui-row-title" : "member-small-title"}>
                  <Title paper={paper} />
                </h3>
                {large && <Authors people={paper.people} slug={slug} />}
                <p className="ui-caption member-source">{sourceOf(paper)}</p>
              </div>
            </li>
          );
        })}
      </ul>
      <Rest
        count={others.length}
        onPhone={others.length + last.length}
        one="publication"
        many="publications"
      >
        <ul className="member-list">
          {last.map((paper) => inList(paper, "member-phone-only"))}
          {others.map((paper) => inList(paper))}
        </ul>
      </Rest>
    </>
  );
}

function StoryItem({ story, className }: { story: DossierStory; className?: string }) {
  const picture = story.image_url && (
    <Image src={story.image_url} alt="" fill sizes="(min-width: 960px) 24vw, 40vw" />
  );
  const Box = story.image_url && isArtwork(story.image_url) ? Plate : Frame;
  return (
    <li className={className}>
      {picture && <Box className="member-picture">{picture}</Box>}
      <div>
        <p className="ui-caption">{story.date}</p>
        <h3 className="member-small-title">
          <Link href={`/news/${story.slug}`}>{story.title}</Link>
        </h3>
      </div>
    </li>
  );
}

export function Stories({ news }: { news: DossierStory[] }) {
  const shown = news.slice(0, STORIES.most);
  const others = news.slice(STORIES.most);
  const last = shown.slice(STORIES.onPhone);
  return (
    <>
      <ul className="member-stories" data-count={shown.length}>
        {shown.map((story) => (
          <StoryItem
            key={story.id}
            story={story}
            className={last.includes(story) ? "member-wide-only" : undefined}
          />
        ))}
      </ul>
      <Rest count={others.length} onPhone={others.length + last.length} one="story" many="stories">
        <ul className="member-stories">
          {last.map((story) => (
            <StoryItem key={story.id} story={story} className="member-phone-only" />
          ))}
          {others.map((story) => (
            <StoryItem key={story.id} story={story} />
          ))}
        </ul>
      </Rest>
    </>
  );
}
