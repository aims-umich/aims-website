// With their extensions, because `npm test` loads this file without a bundler.
import { orgData, type TeamMember } from "./people-data.ts";
import { leadTitle, LEVELS } from "./people-levels.ts";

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
  // Not there until supabase/migrations/member_profile_fields.sql has been run.
  tagline?: string | null;
  github?: string | null;
  scholar?: string | null;
  hometown?: string | null;
  /** Two percentages. Read it with coverPosition in profile/cover-focus.ts. */
  cover_focus?: string | null;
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

/** The home page's tree says who leads a team. */
const LEADS = new Map<string, string>();
const findLeads = (people: TeamMember[]) => {
  for (const person of people) {
    const lead = leadTitle(person);
    if (lead) LEADS.set(person.id, lead);
    findLeads(person.children ?? []);
  }
};
findLeads(orgData.leaders);

export const leadOf = ({ slug }: Pick<Member, "slug">) => LEADS.get(slug);

/** What a member did for the lab beside their research, by slug. Shown as a mark by their name. */
const CREDITS: Record<string, string> = {
  jeremoon: "Designed and built this website",
};

export const creditOf = ({ slug }: Pick<Member, "slug">): string | undefined => CREDITS[slug];

/* ------------------------------------------------------------- One member */

export const portraitOf = ({ image_url }: Member) => image_url || "/people/default.jpg";

export type Contact = {
  kind: "email" | "linkedin" | "website" | "github" | "scholar";
  label: string;
  href: string;
};

const LABELS: Record<Contact["kind"], string> = {
  email: "Email",
  linkedin: "LinkedIn",
  website: "Website",
  github: "GitHub",
  scholar: "Google Scholar",
};

/**
 * A stored address that can be a link, or null. A missing "https://" is added. Text, two
 * addresses, and one pasted into the middle of another are not a link: nobody can say
 * which page was meant.
 */
function linkOf(stored: string | null | undefined) {
  const text = stored?.trim() ?? "";
  const address = /^[\w-]+(\.[\w-]+)+(\/|$)/.test(text) ? `https://${text}` : text;
  const isSingle = /^https?:\/\/\S+$/i.test(address) && !/[^/=]https?:\/\//i.test(address);
  return isSingle && URL.canParse(address) ? address : null;
}

/** Many members keep their GitHub or Google Scholar page as their website. */
function siteOf(href: string): Contact["kind"] {
  const { hostname } = new URL(href);
  if (/^(www\.)?github\.com$/.test(hostname)) return "github";
  if (/^scholar\.google\./.test(hostname)) return "scholar";
  return "website";
}

/**
 * The ways to reach a member that are filled in, at most one of each kind. Some emails
 * are stored as only "@umich.edu".
 */
export function contactsOf({ email, linkedin, website, github, scholar }: Member): Contact[] {
  const contacts: Contact[] = [];
  const add = (kind: Contact["kind"], href: string | null) => {
    if (href) contacts.push({ kind, label: LABELS[kind], href });
  };

  const own = { github: linkOf(github), scholar: linkOf(scholar) };
  const site = linkOf(website);
  const kind = site ? siteOf(site) : "website";
  const isRepeated = (kind === "github" || kind === "scholar") && own[kind] !== null;

  if (email && /^[^@\s]+@/.test(email)) add("email", `mailto:${email}`);
  add("linkedin", linkOf(linkedin));
  if (!isRepeated) add(kind, site);
  add("github", own.github);
  add("scholar", own.scholar);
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

/** The same for a profile: a school that follows itself in the list is named once. */
export function schoolsOf(member: Member) {
  const schools: { school: string; degrees: string[] }[] = [];
  for (const { school, degrees } of educationOf(member)) {
    const last = schools.at(-1);
    if (last?.school === school) last.degrees.push(...degrees);
    else schools.push({ school, degrees: [...degrees] });
  }
  return schools;
}
