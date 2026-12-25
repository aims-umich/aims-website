import type { CSSProperties, ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import { GroupGlyph } from "@/components/site/Glyphs";
import Folded from "@/components/ui/Folded";
import { Fact, Facts } from "@/components/ui/parts";
import { GlyphLink, Section, SmartLink, TextLink } from "@/components/ui/primitives";
import type { Dossier, DossierQuote } from "../dossier";
import { contactsOf, type Member, schoolsOf } from "../member";
import type { Place, PlacePerson } from "../place";
import Opening from "./Opening";
import { openingOf, paragraphsOf } from "./words";
import { Publications, Stories } from "./Work";
import "../members.css";
import "./profile.css";

/** A longer text is folded on a phone. */
const LONG = 420;

const heading = (id: string, words: string) => (
  <h2 id={id} className="ui-subheading">
    {words}
  </h2>
);

/**
 * A member's profile, set like a feature in a magazine: a wide column of story and a
 * narrow one of facts. It shows the dossier it is given and asks nobody for anything, so
 * an editor can render it from a draft. Put it in a Page. What is not filled in is left
 * out, and the grounds still alternate.
 */
export default function MemberProfile({ dossier }: { dossier: Dossier }) {
  const { member, papers, news, place, quote } = dossier;
  const interests = member.interests ?? [];
  // The professor's groups are his interests, which are links already.
  const groups = (place?.groups ?? []).filter(({ name }) => !interests.includes(name));

  const bio = member.bio?.trim();
  const hasPeople = place !== null && place.mentors.length + place.mentees.length > 0;
  const email = contactsOf(member).find(({ kind }) => kind === "email") && member.email;
  const hasFacts = Boolean(
    email || member.department || member.hometown || member.joined_date || groups.length > 0,
  );
  const hasStudies = schoolsOf(member).length > 0;

  const sections: { labelledBy: string; content: ReactNode }[] = [];

  if (quote) sections.push({ labelledBy: "quote", content: <Quote quote={quote} /> });

  if (bio || hasPeople || hasFacts || hasStudies)
    sections.push({
      labelledBy: bio ? "biography" : hasPeople ? "people" : hasFacts ? "contact" : "education",
      content: (
        <div
          className="ui-wrap member-grid"
          data-single={!(bio || hasPeople) || !(hasFacts || hasStudies) || undefined}
        >
          {(bio || hasPeople) && (
            <div className="member-story">
              {bio && <Biography text={bio} />}
              {hasPeople && <People place={place} />}
            </div>
          )}
          {(hasFacts || hasStudies) && (
            <div className="member-rail">
              {hasFacts && <ContactAndInfo member={member} email={email || null} groups={groups} />}
              {hasStudies && <Education member={member} />}
            </div>
          )}
        </div>
      ),
    });

  if (papers.length > 0 || news.length > 0)
    sections.push({
      labelledBy: papers.length > 0 ? "publications" : "news",
      content: (
        <div
          className="ui-wrap member-grid"
          data-single={!papers.length || !news.length || undefined}
        >
          {papers.length > 0 && (
            <div>
              {heading("publications", "Publications")}
              <Publications papers={papers} slug={member.slug} />
            </div>
          )}
          {news.length > 0 && (
            <div>
              {heading("news", "In the news")}
              <Stories news={news} />
            </div>
          )}
        </div>
      ),
    });

  return (
    <div className="member-profile">
      <Opening member={member} lead={place?.lead ?? null} groups={place?.groups ?? []} />
      {sections.map(({ labelledBy, content }, i) => (
        <Section
          key={labelledBy}
          labelledBy={labelledBy}
          ground={i % 2 ? "deep" : "navy"}
          className="member-band"
        >
          {content}
        </Section>
      ))}
    </div>
  );
}

/** What they said on the Culture page: its first sentence set large, then the rest. */
function Quote({ quote: { text, value } }: { quote: DossierQuote }) {
  const { opening, rest } = openingOf(text);
  const large = opening ?? rest;
  const isWide = rest.length > LONG;
  return (
    <figure
      className="ui-wrap member-grid member-quote"
      data-long={large.length > 130 || undefined}
      data-wide={isWide || undefined}
    >
      <blockquote>
        <p>{large}</p>
        {opening && rest && (
          <div>
            {isWide ? (
              <Folded about="of the quote" className="member-columns">
                <p>{rest}</p>
              </Folded>
            ) : (
              rest
            )}
          </div>
        )}
      </blockquote>
      <figcaption id="quote">
        <TextLink href={`/culture#${value.id}`} about="on the Culture page">
          On our core value: {value.title}
        </TextLink>
      </figcaption>
    </figure>
  );
}

function Biography({ text }: { text: string }) {
  const { opening, rest } = openingOf(text);
  const paragraphs = paragraphsOf(rest).map((paragraph, i) => <p key={i}>{paragraph}</p>);
  return (
    <div>
      {heading("biography", "Biography")}
      {opening && <p className="member-standfirst">{opening}</p>}
      {rest.length > LONG ? (
        <Folded about="of the biography" className="member-columns">
          {paragraphs}
        </Folded>
      ) : (
        rest && <div className="member-columns">{paragraphs}</div>
      )}
    </div>
  );
}

/** Who they work with, as faces. */
function People({ place: { mentors, mentees } }: { place: Place }) {
  const sides = [
    { name: "Mentored by", people: mentors },
    { name: "Mentoring", people: mentees },
  ].filter(({ people }) => people.length > 0);

  // Both sides share one row of faces. The longer list wraps in the columns that are left.
  const everybody = mentors.length + mentees.length;
  const columns = everybody > 3 ? 4 : 3;
  const spanOf = (people: PlacePerson[]) =>
    Math.min(people.length, Math.max(1, columns - (everybody - people.length)));
  return (
    <div>
      {heading("people", "In the lab")}
      <div className="member-people" style={{ "--columns": columns } as CSSProperties}>
        {sides.map(({ name, people }) => (
          <div key={name} style={{ "--span": spanOf(people) } as CSSProperties}>
            <h3 className="ui-label">{name}</h3>
            <ul>
              {people.map((person) => (
                <PersonLink key={person.slug} person={person} />
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function PersonLink({ person: { slug, name, role, lead, portrait } }: { person: PlacePerson }) {
  return (
    <li>
      <Link href={`/members/${slug}`}>
        <span className="member-face">
          <Image src={portrait} alt="" fill sizes="80px" />
        </span>
        <span>
          <span>{name}</span>
          <span>{lead ?? role}</span>
        </span>
      </Link>
    </li>
  );
}

function ContactAndInfo({
  member,
  email,
  groups,
}: {
  member: Member;
  email: string | null;
  groups: Place["groups"];
}) {
  return (
    <div>
      {heading("contact", "Contact & Info")}
      <div className="member-facts">
        <Facts>
          <Fact name="Email">{email && <SmartLink href={`mailto:${email}`}>{email}</SmartLink>}</Fact>
          <Fact name="Department">{member.department}</Fact>
          <Fact name={groups.length > 1 ? "Groups" : "Group"}>
            {groups.length > 0 &&
              groups.map(({ id, name, href }) => (
                <span key={id} className="member-group">
                  <GlyphLink href={href} icon={<GroupGlyph id={id} width={18} height={18} />}>
                    {name}
                  </GlyphLink>
                </span>
              ))}
          </Fact>
          <Fact name="Hometown">{member.hometown}</Fact>
          {/* It is under the name as well, which on a phone is not far above. */}
          <Fact name="Joined" className="member-wide-only">
            {member.joined_date}
          </Fact>
        </Facts>
      </div>
    </div>
  );
}

function Education({ member }: { member: Member }) {
  return (
    <div>
      {heading("education", "Education")}
      <ul className="ui-rows member-education">
        {schoolsOf(member).map(({ school, degrees }, i) => (
          <li key={i}>
            <h3>{school}</h3>
            {degrees.map((degree, j) => (
              <p key={j}>{degree}</p>
            ))}
          </li>
        ))}
      </ul>
    </div>
  );
}
