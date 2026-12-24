import { type CSSProperties, Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { Server } from "lucide-react";
import type { TeamMember } from "@/components/members/people-data";
import { isMachine } from "@/components/members/people-levels";

/**
 * Photos taken from further away, so that every face reads at small sizes: where
 * the face is in the square crop, in percent, and how far to zoom in on it.
 */
const FACE: Record<string, [x: number, y: number, zoom: number]> = {
  abkamal: [50, 33, 1.5],
  arsha: [50, 28, 1.4],
  cfruble: [50, 45, 1.3],
  clairekm: [55, 42, 1.7],
  davidgw: [51, 42, 1.15],
  eaheart: [53, 28, 1.45],
  hsiencc: [34, 38, 2.9],
  jeremoon: [46, 50, 1.3],
  lprotche: [49, 42, 1.5],
  pbahl: [50, 26, 1.9],
  shebromi: [55, 45, 1.25],
  sshamant: [53, 42, 1.3],
  unabila: [50, 36, 1.5],
  yjson: [54, 42, 1.25],
};

/** The zoom's fixed point that carries the face to the middle, or as near as the photo allows. */
function closeUp(id: string): CSSProperties | undefined {
  const face = FACE[id];
  if (!face) return undefined;
  const [x, y, zoom] = face;
  const origin = (at: number) => `${Math.min(100, Math.max(0, (zoom * at - 48) / (zoom - 1))).toFixed(1)}%`;
  return { transform: `scale(${zoom})`, transformOrigin: `${origin(x)} ${origin(y)}` };
}

/** One person as a single link, or one compute node, which has no page to link to. */
export default function PeoplePerson({
  member,
  branches = false,
}: {
  member: TeamMember;
  /** Draws the start of the line down to the people this one leads. */
  branches?: boolean;
}) {
  const machine = isMachine(member);
  const body = (
    <>
      <span className="people-photo" data-portrait={member.id}>
        {machine ? (
          <Server strokeWidth={1.25} aria-hidden />
        ) : (
          <Image
            src={member.imageUrl || "/people/default.jpg"}
            alt=""
            fill
            sizes="112px"
            style={closeUp(member.id)}
          />
        )}
      </span>
      <span className="people-text">
        <span className="people-name">
          {member.name.split(" ").map((word, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              {word.includes("-") ? <span>{word}</span> : word}
            </Fragment>
          ))}
        </span>
        {/* A machine's role only repeats its name. */}
        {!machine && <span className="people-role">{member.role}</span>}
        {member.keywords && <span className="people-keywords">{member.keywords.join(", ")}</span>}
      </span>
    </>
  );

  return machine ? (
    <div className="people-person" data-machine>
      {body}
    </div>
  ) : (
    <Link href={`/members/${member.id}`} className="people-person" data-branches={branches || undefined}>
      {body}
    </Link>
  );
}
