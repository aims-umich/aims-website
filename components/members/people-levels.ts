import type { TeamMember } from "./people-data";

export const LEVELS = [
  "Principal Investigators",
  "Group Leads",
  "Research Fellows and Scientists",
  "Graduate Students",
  "Undergraduates",
] as const;

export type Level = (typeof LEVELS)[number];

/** A lead is listed twice: with the leads, and at the career stage below. */
const LEAD_STAGE: Record<string, Level> = {
  hyungjki: "Research Fellows and Scientists",
  malradai: "Research Fellows and Scientists",
  tunkleo: "Graduate Students",
  myerspat: "Graduate Students",
};

const STATUS_LEVEL: Record<string, Level> = {
  "Principal Investigator": "Principal Investigators",
  "Group Lead": "Group Leads",
  "Research Fellow and Scientist": "Research Fellows and Scientists",
  Postdoc: "Research Fellows and Scientists",
  PhD: "Graduate Students",
  "PhD Student": "Graduate Students",
  Graduate: "Graduate Students",
  "Graduate Student": "Graduate Students",
  Undergraduate: "Undergraduates",
};

/** Within the graduate students: PhD students, then MS students, then leads. */
const graduateRank = ({ status }: TeamMember) =>
  status.startsWith("PhD") ? 0 : status === "Group Lead" ? 2 : 1;

/** What a person leads, as the tree puts it in their role: "PhD student (Controls Lead)". */
export const leadTitle = ({ role }: TeamMember) => role.match(/\((.+ Lead)\)/)?.[1];

/** Compute nodes sit in the tree beside the people who run them. */
export const isMachine = (member: TeamMember) => member.status.endsWith(" Machine");

/** Everyone by career stage. The machines have no stage, so they are left out. */
export function groupByLevel(leaders: TeamMember[]): Record<Level, TeamMember[]> {
  const levels = Object.fromEntries(LEVELS.map((level) => [level, [] as TeamMember[]])) as Record<
    Level,
    TeamMember[]
  >;

  const place = (member: TeamMember) => {
    const level = STATUS_LEVEL[member.status];
    if (level) levels[level].push(member);
    const stage = level === "Group Leads" && LEAD_STAGE[member.id];
    if (stage) levels[stage].push(member);
    member.children?.forEach(place);
  };
  leaders.forEach(place);

  for (const level of LEVELS)
    levels[level].sort(
      (a, b) =>
        (level === "Graduate Students" ? graduateRank(a) - graduateRank(b) : 0) ||
        a.name.localeCompare(b.name),
    );
  return levels;
}
