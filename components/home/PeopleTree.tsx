import { type TeamMember, orgData } from "@/components/members/people-data";
import PeoplePerson from "./PeoplePerson";

/** A team with more nodes than this hangs from two rails side by side. */
const RAIL_LIMIT = 8;

const size = (member: TeamMember): number =>
  1 + (member.children ?? []).reduce((sum, child) => sum + size(child), 0);

/** Split a long team in two at the point that leaves both rails closest in length. */
function toRails(members: TeamMember[]): TeamMember[][] {
  const total = members.reduce((sum, member) => sum + size(member), 0);
  if (total <= RAIL_LIMIT) return [members];
  let cut = 0;
  let best = total;
  let seen = 0;
  members.forEach((member, i) => {
    seen += size(member);
    const gap = Math.abs(total - 2 * seen);
    if (gap < best) {
      best = gap;
      cut = i + 1;
    }
  });
  return [members.slice(0, cut), members.slice(cut)];
}

/** "Research Scientist (Reactors Lead)" names the Reactors team. */
const teamName = (lead: TeamMember) => lead.role.match(/\((.+) Lead\)/)?.[1];

function Rail({ members }: { members: TeamMember[] }) {
  return (
    <ul className="people-rail">
      {members.map((member) => (
        <li key={member.id}>
          <PeoplePerson member={member} branches={!!member.children?.length} />
          {!!member.children?.length && <Rail members={member.children} />}
        </li>
      ))}
    </ul>
  );
}

/**
 * Who reports to whom. The teams stand side by side, and each one descends like
 * a file tree, so the tree grows down the page and never sideways.
 */
export default function PeopleTree() {
  return (
    <ul className="people-tree">
      {orgData.leaders.map((leader) => (
        <li key={leader.id}>
          <PeoplePerson member={leader} branches />
          <ul className="people-teams">
            {(leader.children ?? []).map((lead) => {
              const rails = toRails(lead.children ?? []);
              return (
                <li key={lead.id} className="people-team" data-split={rails.length > 1 || undefined}>
                  <i className="people-line-spine" aria-hidden />
                  <i className="people-line-twig" aria-hidden />
                  <i className="people-line-bus" aria-hidden />
                  <i className="people-line-drop" aria-hidden />
                  <h3>{teamName(lead)}</h3>
                  <PeoplePerson member={lead} branches />
                  <div className="people-rails">
                    {rails.map((members) => (
                      <Rail key={members[0]?.id} members={members} />
                    ))}
                  </div>
                </li>
              );
            })}
          </ul>
        </li>
      ))}
    </ul>
  );
}
