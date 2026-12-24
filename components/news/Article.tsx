import Link from "next/link";
import { ArrowLeft, ArrowRight, ExternalLink } from "lucide-react";
import { FaFacebook, FaLinkedin, FaXTwitter } from "react-icons/fa6";
import PageHead from "@/components/ui/PageHead";
import { BackLink, IconLink } from "@/components/ui/parts";
import { ButtonLink, Ledger, Page, Section } from "@/components/ui/primitives";
import { Prose } from "@/components/ui/Prose";
import { Record, Records } from "@/components/ui/Records";
import { siteConfig } from "@/lib/seo";
import { type Story } from "./stories";
import StoryPicture, { Dateline } from "./StoryPicture";
import WholePhoto from "./WholePhoto";
import "./newsroom.css";

/** Text up to this length is read in the page head, beside the photo. */
const SHORT = 280;
const RELATED = 3;

/** One story. `stories` is the whole archive, newest first. */
export default function Article({ story, stories }: { story: Story; stories: Story[] }) {
  const text = story.content?.trim() ?? "";
  const isShort = text.length <= SHORT && !/\n\s*\n/.test(text);
  const photos = story.images ?? [];
  const hasBody = !isShort || photos.length > 0;

  const place = stories.findIndex(({ slug }) => slug === story.slug);
  const newer = stories[place - 1];
  const older = place < 0 ? undefined : stories[place + 1];
  // The two next to this one have links of their own.
  const related = stories
    .filter((other) => other.category === story.category)
    .filter((other) => other.slug !== story.slug && other !== newer && other !== older)
    .slice(0, RELATED);

  // It follows the text, which says that the link is below.
  const read = story.link && (
    <ButtonLink primary href={story.link}>
      <ExternalLink size={18} strokeWidth={1.75} aria-hidden />
      View Full Article
    </ButtonLink>
  );

  return (
    <Page>
      <PageHead
        long
        title={story.title}
        back={<BackLink href="/news">Back to News</BackLink>}
        intro={
          <div className="newsroom-words">
            <Dateline story={story} byline />
            {story.excerpt && <p className="ui-lead">{story.excerpt}</p>}
            {isShort && text && <Prose text={text} />}
          </div>
        }
        actions={isShort && read}
        meta={isShort && <Share story={story} />}
        visual={
          story.image_url && (
            <div className="newsroom-lead">
              <WholePhoto
                eager
                src={story.image_url}
                alt={story.title}
                sizes="(min-width: 900px) 48vw, 92vw"
              />
            </div>
          )
        }
      />

      {hasBody && (
        <Section labelledBy="page-title" pad>
          {!isShort && (
            <Ledger name={<Share story={story} />}>
              <Prose text={text} />
              {read && <div className="newsroom-read">{read}</div>}
            </Ledger>
          )}
          {photos.length > 0 && (
            <div className="ui-wrap newsroom-photos" data-after-text={!isShort || undefined}>
              {photos.map((src, i) => (
                <WholePhoto
                  key={src}
                  src={src}
                  alt={`${story.title}, photo ${i + 2} of ${photos.length + 1}`}
                  sizes="(min-width: 900px) 60vw, 92vw"
                />
              ))}
            </div>
          )}
        </Section>
      )}

      <Section labelledBy="newsroom-more" ground={hasBody ? "deep" : "navy"}>
        <h2 id="newsroom-more" className="sr-only">
          More news
        </h2>
        <div className="ui-wrap newsroom-steps">
          {older && <Step story={older} label="Older" />}
          {newer && <Step story={newer} label="Newer" />}
        </div>
        <div className="ui-wrap newsroom-back">
          <BackLink href="/news">Back to News</BackLink>
        </div>
      </Section>

      {related.length > 0 && (
        <Section labelledBy="newsroom-related" ground={hasBody ? "navy" : "deep"} pad>
          <div className="ui-wrap newsroom-related">
            <h2 id="newsroom-related" className="ui-title">
              Related Articles
            </h2>
            <Records view="grid" shape="figure">
              {related.map((other) => (
                <Record
                  key={other.id}
                  title={other.title}
                  href={`/news/${other.slug}`}
                  media={
                    other.image_url && (
                      <StoryPicture story={other} sizes="(min-width: 1080px) 31vw, 92vw" />
                    )
                  }
                  meta={[other.date]}
                />
              ))}
            </Records>
          </div>
        </Section>
      )}
    </Page>
  );
}

function Share({ story }: { story: Story }) {
  const url = encodeURIComponent(`${siteConfig.url}/news/${story.slug}`);
  return (
    <div className="newsroom-share">
      <span className="ui-label">Share:</span>
      <IconLink
        small
        label="Share on X"
        href={`https://x.com/intent/post?url=${url}&text=${encodeURIComponent(story.title)}`}
      >
        <FaXTwitter size={17} aria-hidden />
      </IconLink>
      <IconLink
        small
        label="Share on Facebook"
        href={`https://www.facebook.com/sharer/sharer.php?u=${url}`}
      >
        <FaFacebook size={18} aria-hidden />
      </IconLink>
      <IconLink
        small
        label="Share on LinkedIn"
        href={`https://www.linkedin.com/sharing/share-offsite/?url=${url}`}
      >
        <FaLinkedin size={18} aria-hidden />
      </IconLink>
    </div>
  );
}

/** Time runs to the right, as in the timeline on the news page. */
function Step({ story, label }: { story: Story; label: "Older" | "Newer" }) {
  const Arrow = label === "Older" ? ArrowLeft : ArrowRight;
  return (
    <Link href={`/news/${story.slug}`} className="newsroom-step" data-side={label.toLowerCase()}>
      <span className="ui-label">
        <Arrow size={18} strokeWidth={1.75} aria-hidden />
        {label} story
      </span>
      <StoryPicture story={story} sizes="(min-width: 900px) 15vw, 34vw" />
      <span className="newsroom-step-words">
        <span className="ui-row-title">{story.title}</span>
        <span className="ui-caption">{story.date}</span>
      </span>
    </Link>
  );
}
