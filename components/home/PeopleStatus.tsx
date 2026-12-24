import { ChevronDown } from "lucide-react";
import { orgData } from "@/components/members/people-data";
import { LEVELS, groupByLevel } from "@/components/members/people-levels";
import PeoplePerson from "./PeoplePerson";

const levels = groupByLevel(orgData.leaders);

/** Everyone by career stage, in sections that fold. */
export default function PeopleStatus({
  folded,
  onToggle,
}: {
  folded: ReadonlySet<string>;
  onToggle: (title: string) => void;
}) {
  return (
    <div>
      {LEVELS.filter((level) => levels[level].length > 0).map((level, i) => {
        const open = !folded.has(level);
        const members = levels[level];
        return (
          <section key={level} className="people-fold" aria-labelledby={`people-fold-${i}`}>
            <h3>
              <button
                type="button"
                id={`people-fold-${i}`}
                aria-expanded={open}
                aria-controls={`people-list-${i}`}
                onClick={() => onToggle(level)}
              >
                <span>
                  {level} <span className="people-count">{members.length}</span>
                </span>
                <ChevronDown size={20} strokeWidth={1.75} aria-hidden />
              </button>
            </h3>
            <ul id={`people-list-${i}`} hidden={!open}>
              {members.map((member) => (
                <li key={member.id}>
                  <PeoplePerson member={member} />
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
