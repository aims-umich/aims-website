"use client";

import Image from "next/image";
import { type CSSProperties, useState } from "react";
import { Mail } from "lucide-react";
import { GroupGlyph } from "@/components/site/Glyphs";
import { BackLink } from "@/components/ui/parts";
import { ButtonLink, GlyphLink } from "@/components/ui/primitives";
import { contactsOf, type Member, portraitOf } from "../member";
import { Credit } from "../MemberParts";
import type { Place } from "../place";
import { coverPosition } from "./cover-focus";
import { nameLines } from "./words";

/**
 * The top of a profile. A cover photo is the stage: the whole width of the page,
 * dissolving into navy where the name begins, with the portrait standing on the line
 * below. Without a cover the portrait is the stage, to the edges of the page.
 */
export default function Opening({
  member,
  lead,
  groups,
}: {
  member: Member;
  /** "Controls Lead", for somebody who leads a group. */
  lead: string | null;
  groups: Place["groups"];
}) {
  // A stored cover can point to a file that does not exist.
  const [broken, setBroken] = useState<string | null>(null);
  const cover = member.hero_image_url !== broken && member.hero_image_url;
  const fail = () => setBroken(member.hero_image_url);

  const { lines, width } = nameLines(member.name);
  const interests = member.interests ?? [];
  const contacts = contactsOf(member);
  const role = member.role?.trim() || member.status;
  const standing = [
    ["Principal Investigator", "Alumni"].find((name) => name === member.status && name !== role),
    lead,
    member.joined_date && `Joined ${member.joined_date}`,
  ].filter(Boolean);

  return (
    <header className="member-opening" data-stage={cover ? "cover" : "portrait"}>
      {cover && (
        <div className="member-cover">
          <Image
            key={cover}
            // It may have failed before this code ran, and then onError stays silent.
            ref={(image) => {
              if (image?.complete && image.naturalWidth === 0) fail();
            }}
            onError={fail}
            src={cover}
            alt={`Cover photo of ${member.name}`}
            fill
            priority
            sizes="100vw"
            style={{ objectPosition: coverPosition(member.cover_focus) }}
          />
        </div>
      )}

      <div className="ui-wrap member-grid">
        <div className="member-back">
          <BackLink href="/members">Back to Team</BackLink>
        </div>

        <div className="member-portrait">
          <div>
            <Image
              src={portraitOf(member)}
              alt={member.name}
              fill
              priority
              sizes="(min-width: 960px) 36vw, (min-width: 600px) 40vw, 60vw"
            />
          </div>
          <Credit member={member} />
        </div>

        <div className="member-title">
          <h1 id="page-title" className="member-name" style={{ "--ems": width } as CSSProperties}>
            {lines.map((line, i) => (
              <span key={i}>{line} </span>
            ))}
          </h1>

          {member.tagline?.trim() && <p className="member-tagline">{member.tagline}</p>}

          <div className="member-lines">
            <div>
              <p className="ui-row-title">{role}</p>
              {standing.length > 0 && (
                <p className="member-standing">
                  {standing.map((words) => (
                    <span key={words}>{words}</span>
                  ))}
                </p>
              )}
              {contacts.length > 0 && (
                <div className="ui-actions member-contacts">
                  {contacts.map(({ kind, label, href }) => (
                    <ButtonLink
                      key={kind}
                      small
                      primary={kind === "email"}
                      href={href}
                      about={`of ${member.name}`}
                    >
                      {kind === "email" && <Mail size={17} strokeWidth={2} aria-hidden />}
                      {label}
                    </ButtonLink>
                  ))}
                </div>
              )}
            </div>
            {interests.length > 0 && (
              <div>
                <h2 className="ui-label">Research Interests</h2>
                <ul className="ui-rows member-interests">
                  {interests.map((interest) => {
                    const group = groups.find(({ name }) => name === interest);
                    return (
                      <li key={interest}>
                        {group ? (
                          <span className="member-group">
                            <GlyphLink
                              href={group.href}
                              icon={<GroupGlyph id={group.id} width={20} height={20} />}
                            >
                              {interest}
                            </GlyphLink>
                          </span>
                        ) : (
                          interest
                        )}
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
