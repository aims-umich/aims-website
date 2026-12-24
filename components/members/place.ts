// Where a member stands in the lab's tree, for their profile. Extensions and no "@/",
// because `npm test` loads this file without a bundler.
import { type Group, GROUP_NAMES } from "../research/directory/items.ts";
import { leadOf, type Member, portraitOf } from "./member.ts";
import type { TeamMember } from "./people-data.ts";
import { isMachine, leadTitle } from "./people-levels.ts";

/** Somebody to link to, as their own profile has them. */
export type PlacePerson = {
  slug: string;
  name: string;
  role: string | null;
  /** "Computing Lead". */
  lead: string | null;
  portrait: string;
};

export type Place = {
  /** The research groups they belong to, in the lab's order. The PI has all three. */
  groups: { id: Group; name: string; href: string }[];
  /** "Controls Lead", for somebody who leads one. */
  lead: string | null;
  /** Their topics in the tree, which are shorter than the interests on their profile. */
  topics: string[];
  /** Whom they report to, the nearest first and the PI last. */
  mentors: PlacePerson[];
  /** Whom they lead or mentor directly. */
  mentees: PlacePerson[];
};

/** From the top of the tree down to this person. Empty when they are not in it. */
function pathTo(slug: string, people: TeamMember[]): TeamMember[] {
  for (const person of people) {
    if (person.id === slug) return [person];
    const below = pathTo(slug, person.children ?? []);
    if (below.length > 0) return [person, ...below];
  }
  return [];
}

/**
 * The group of the nearest person above them, or of themselves, who leads one. "HPC" is
 * no research group, so its lead has none. The PI leads no single one: his groups are his
 * topics in the tree. Everybody else's topics are subjects, not groups.
 */
function groupsOf(path: TeamMember[]) {
  const lead = path.map(leadTitle).findLast(Boolean);
  const names = lead ? [lead.replace(/ Lead$/, "")] : (path.at(-1)?.keywords ?? []);
  return (Object.keys(GROUP_NAMES) as Group[])
    .filter((id) => names.includes(GROUP_NAMES[id]))
    .map((id) => ({ id, name: GROUP_NAMES[id], href: `/research/${id}` }));
}

/** Null for alumni and everybody else who is not in the tree. */
export function placeOf(
  slug: string,
  leaders: TeamMember[],
  roster: readonly Member[],
): Place | null {
  const path = pathTo(slug, leaders);
  const person = path.at(-1);
  if (!person) return null;

  // Somebody in the tree without a profile has no page to link to.
  const toPeople = (people: TeamMember[]) =>
    people
      .filter((one) => !isMachine(one))
      .flatMap(({ id }) => roster.find((member) => member.slug === id) ?? [])
      .map((member) => ({
        slug: member.slug,
        name: member.name,
        role: member.role,
        lead: leadOf(member) ?? null,
        portrait: portraitOf(member),
      }));

  return {
    groups: groupsOf(path),
    lead: leadTitle(person) ?? null,
    topics: person.keywords ?? [],
    mentors: toPeople(path.slice(0, -1).reverse()),
    mentees: toPeople(person.children ?? []),
  };
}
