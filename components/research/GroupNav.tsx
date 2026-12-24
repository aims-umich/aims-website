import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { GroupGlyph } from "@/components/site/Glyphs";
import type { GroupId } from "@/components/site/nav";
import { researchGroups } from "./groups";
import "./group-nav.css";

/** The row of research groups under the page head, with this page's own marked. */
export function GroupTabs({ current }: { current: GroupId }) {
  return (
    <nav className="groups-tabs" aria-label="Research groups">
      <ul className="ui-wrap">
        {researchGroups.map(({ id, title, href }) => (
          <li key={id}>
            <Link href={href} aria-current={id === current ? "page" : undefined}>
              <GroupGlyph id={id} width={22} height={22} />
              {title}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

/** Where to go from the end of the page: the groups it is not about. */
export function OtherGroups({ current }: { current: GroupId }) {
  return (
    <nav className="ui-section groups-others" data-ground="deep" aria-label="Other research groups">
      <ul className="ui-wrap">
        {researchGroups
          .filter(({ id }) => id !== current)
          .map(({ id, title, line, href }) => (
            <li key={id}>
              <Link href={href}>
                <GroupGlyph id={id} width={34} height={34} strokeWidth={1.2} />
                <span className="ui-subheading">{title}</span>
                <span className="groups-others-line">{line}</span>
                <ArrowRight size={20} strokeWidth={1.75} aria-hidden />
              </Link>
            </li>
          ))}
      </ul>
    </nav>
  );
}
