import { orgData, type TeamMember } from "./people-data";
import { LEVELS } from "./people-levels";

/** A row of the members table. */
export type Member = {
  id: string;
  slug: string;
  name: string;
  email: string | null;
  status: string;
  role: string | null;
  joined_date: string | null;
  image_url: string | null;
  hero_image_url: string | null;
  bio: string | null;
  interests: string[] | null;
  education: string[] | null;
  degrees: string[] | null;
  department: string | null;
  linkedin: string | null;
  website: string | null;
};

/* ------------------------------------------------------------- The roster */

const ALUMNI = "Alumni";
/** A status nobody has thought of yet still puts its member on the page. */
const OTHERS = "Other Members";

/** The career stages of the home page, in its words and its order, then the alumni. */
const STAGES = [...LEVELS, OTHERS, ALUMNI] as const;
export type Stage = (typeof STAGES)[number];

const STATUS_STAGE: Record<string, Stage> = {
  "Principal Investigator": "Principal Investigators",
  "Research Scientist": "Research Fellows and Scientists",
  Postdoc: "Research Fellows and Scientists",
  PhD: "Graduate Students",
  Graduate: "Graduate Students",
  Undergraduate: "Undergraduates",
  Alumni: ALUMNI,
};

const stageOf = ({ status }: Member) => STATUS_STAGE[status] ?? OTHERS;

/** The filters. "All" is everyone in the lab today. */
export const CATEGORIES = [
  { value: "all", label: "All Members" },
  { value: "Principal Investigators", label: "Principal Investigators" },
  { value: "Research Fellows and Scientists", label: "Postdocs" },
  { value: "Graduate Students", label: "PhD + Graduate" },
  { value: "Undergraduates", label: "Undergraduate" },
  { value: ALUMNI, label: "Alumni" },
] as const satisfies readonly { value: "all" | Stage; label: string }[];

export type Category = (typeof CATEGORIES)[number]["value"];

export const inCategory = (member: Member, category: Category) =>
  category === "all" ? stageOf(member) !== ALUMNI : stageOf(member) === category;

export function matches(member: Member, query: string) {
  const wanted = query.trim().toLowerCase();
  return [member.name, member.role, leadOf(member), ...(member.interests ?? [])].some((text) =>
    text?.toLowerCase().includes(wanted),
  );
}

/** "Showing 1 member" and the career stages share this. */
export const countOf = (n: number) => `${n} ${n === 1 ? "member" : "members"}`;

/** PhD students come before MS students, as on the home page; then by name. */
const rank = ({ status }: Member) => (status === "PhD" ? 0 : 1);

/** The members by career stage, without the stages nobody is at. */
export const byStage = (members: Member[]) =>
  STAGES.map((stage) => ({
    stage,
    members: members
      .filter((member) => stageOf(member) === stage)
      .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name)),
  })).filter((group) => group.members.length > 0);

/** The home page's tree says who leads a team: "PhD student (Controls Lead)". */
const LEADS = new Map<string, string>();
const findLeads = (people: TeamMember[]) => {
  for (const { id, role, children = [] } of people) {
    const lead = role.match(/\((.+ Lead)\)/)?.[1];
    if (lead) LEADS.set(id, lead);
    findLeads(children);
  }
};
findLeads(orgData.leaders);

export const leadOf = ({ slug }: Member) => LEADS.get(slug);

/* ------------------------------------------------------------- One member */

export const portraitOf = ({ image_url }: Member) => image_url || "/people/default.jpg";

export type Contact = { kind: "email" | "linkedin" | "website"; label: string; href: string };

const SITES: Record<string, string> = {
  "scholar.google.com": "Google Scholar",
  "github.com": "GitHub",
};

/** The ways to reach a member that are filled in. Some emails are stored as only "@umich.edu". */
export function contactsOf({ email, linkedin, website }: Member): Contact[] {
  const contacts: Contact[] = [];
  if (email && /^[^@\s]+@/.test(email))
    contacts.push({ kind: "email", label: "Email", href: `mailto:${email}` });
  if (linkedin) contacts.push({ kind: "linkedin", label: "LinkedIn", href: linkedin });
  if (website) {
    const host = URL.canParse(website) ? new URL(website).hostname : "";
    contacts.push({ kind: "website", label: SITES[host] ?? "Website", href: website });
  }
  return contacts;
}

/**
 * Schools with their degrees. The two lists are stored side by side; degrees left
 * over at the end are more degrees from the last school. Some were stored split at
 * the comma before the year, which is put back.
 */
export function educationOf(member: Member) {
  const schools = member.education ?? [];
  const degrees = (member.degrees ?? []).reduce<string[]>((all, degree) => {
    if (/^\d{4}$/.test(degree) && all.length > 0) all.push(`${all.pop()}, ${degree}`);
    else all.push(degree);
    return all;
  }, []);
  const last = schools.length - 1;
  return schools.map((school, i) => ({
    school,
    degrees: i === last ? degrees.slice(i) : degrees.slice(i, i + 1),
  }));
}
