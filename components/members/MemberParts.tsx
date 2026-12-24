import type { ReactNode } from "react";
import Image from "next/image";
import { Globe, Mail } from "lucide-react";
import { FaLinkedin } from "react-icons/fa6";
import { Frame } from "@/components/ui/primitives";
import { type Contact, contactsOf, educationOf, type Member, portraitOf } from "./member";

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

const ICONS: Record<Contact["kind"], ReactNode> = {
  email: <Mail size={19} strokeWidth={1.75} aria-hidden />,
  linkedin: <FaLinkedin size={18} aria-hidden />,
  website: <Globe size={19} strokeWidth={1.75} aria-hidden />,
};

/** Quiet icons for a list of many people, where a row of bordered ones would shout. */
export function ContactIcons({ member }: { member: Member }) {
  return contactsOf(member).map(({ kind, label, href }) => {
    const away = kind !== "email";
    return (
      <a
        key={kind}
        href={href}
        className="members-icon"
        title={label}
        aria-label={`${label}, ${member.name}${away ? " (opens in a new tab)" : ""}`}
        {...(away && { target: "_blank", rel: "noopener noreferrer" })}
      >
        {ICONS[kind]}
      </a>
    );
  });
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
