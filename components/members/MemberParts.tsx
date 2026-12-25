import type { ReactNode } from "react";
import Image from "next/image";
import { DraftingCompass, Globe, GraduationCap, Mail } from "lucide-react";
import { FaGithub, FaLinkedin } from "react-icons/fa6";
import { IconLink } from "@/components/ui/parts";
import { Frame } from "@/components/ui/primitives";
import {
  type Contact,
  contactsOf,
  creditOf,
  educationOf,
  type Member,
  portraitOf,
} from "./member";

/** A member's photo in its own colors, cropped to a square that keeps the head. */
export function Portrait({
  member,
  sizes,
  alt = "",
  priority = false,
  className = "",
}: {
  member: Member;
  sizes: string;
  /** Empty beside the name, which already says who it is. */
  alt?: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Frame className={`members-portrait ${className}`}>
      <Image src={portraitOf(member)} alt={alt} fill sizes={sizes} priority={priority} />
    </Frame>
  );
}

/**
 * What a member did for the lab beside their research, like the maker's plate on an
 * instrument. Nothing for everybody else.
 */
export function Credit({ member }: { member: Member }) {
  const credit = creditOf(member);
  return (
    credit && (
      <span className="members-credit">
        <span>
          <DraftingCompass size={18} strokeWidth={2} aria-hidden />
        </span>
        <span>{credit}</span>
      </span>
    )
  );
}

const ICONS: Record<Contact["kind"], ReactNode> = {
  email: <Mail size={19} strokeWidth={1.75} aria-hidden />,
  linkedin: <FaLinkedin size={18} aria-hidden />,
  website: <Globe size={19} strokeWidth={1.75} aria-hidden />,
  github: <FaGithub size={18} aria-hidden />,
  scholar: <GraduationCap size={20} strokeWidth={1.75} aria-hidden />,
};

/** The ways to reach a member, as quiet icons. */
export function ContactIcons({
  member,
  most,
}: {
  member: Member;
  /** Shows only the first few, where there is no room for all. */
  most?: number;
}) {
  return contactsOf(member).slice(0, most).map(({ kind, label, href }) => (
    <IconLink key={kind} quiet href={href} label={label} about={`of ${member.name}`}>
      {ICONS[kind]}
    </IconLink>
  ));
}

/** Interests and education, as they stand in the list and in the quick view. */
export function Background({
  member,
  level: Heading,
}: {
  member: Member;
  /** One below the heading the member is under. */
  level: "h3" | "h5";
}) {
  const interests = member.interests ?? [];
  const education = educationOf(member);
  return (
    <div className="members-background">
      {interests.length > 0 && (
        <div>
          <Heading>Interests</Heading>
          <ul>
            {interests.map((interest, i) => (
              <li key={i}>{interest}</li>
            ))}
          </ul>
        </div>
      )}
      {education.length > 0 && (
        <div>
          <Heading>Education</Heading>
          <ul>
            {education.map(({ school, degrees }, i) => (
              <li key={i}>
                {school}
                {degrees.map((degree, j) => (
                  <span key={j}>{degree}</span>
                ))}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
