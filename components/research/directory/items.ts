import type { GroupId } from "@/components/site/nav";

/** One row of the `research` table. Admins edit the row as it is stored. */
export type ResearchItem = {
  id: string;
  type: string;
  title: string;
  group_name: string | null;
  image_url: string | null;
  authors: string[] | null;
  journal: string | null;
  year: number | null;
  timestamp: number | null;
  abstract: string | null;
  keywords: string[] | null;
  doi: string | null;
  pdf_url: string | null;
  description: string | null;
  status: string | null;
  start_year: number | null;
  end_year: number | null;
  funding_source: string | null;
  collaborators: string[] | null;
  website_url: string | null;
};

export type Group = Exclude<GroupId, "software">;
export type GroupFilter = "all" | Group;

export const GROUP_NAMES: Record<Group, string> = {
  reactors: "Reactors",
  computing: "Computing",
  controls: "Controls",
};

/** The group with a page of its own that this item belongs to, if there is one. */
export const groupOf = (item: ResearchItem): Group | null => {
  const name = item.group_name;
  return name && name in GROUP_NAMES ? (name as Group) : null;
};

export const isProject = (item: ResearchItem) => item.type === "project";

/** A publication's year, or the year a project began. */
export const yearOf = (item: ResearchItem) => item.year || item.start_year || null;

/** The admin form stores a project's text as its abstract; older rows have a description. */
export const summaryOf = (item: ResearchItem) =>
  isProject(item) ? item.description || item.abstract : item.abstract;

/** Where the item can be read, and what the link says. */
export const readingOf = (item: ResearchItem) => {
  if (isProject(item) && item.website_url)
    return { href: item.website_url, label: "Visit Project Website" };
  return item.pdf_url ? { href: item.pdf_url, label: "View Paper" } : null;
};

function matches(item: ResearchItem, group: GroupFilter, query: string) {
  if (group !== "all" && item.group_name !== group) return false;
  const wanted = query.trim().toLowerCase();
  if (!wanted) return true;
  return [
    item.title,
    item.journal,
    item.description,
    ...(item.authors ?? []),
    ...(item.keywords ?? []),
    ...(item.collaborators ?? []),
  ].some((text) => text?.toLowerCase().includes(wanted));
}

/** "Showing 1 item" and "Showing 38 items" share this. */
export const countOf = (n: number) => `${n} ${n === 1 ? "item" : "items"}`;

export type Filters = { group: GroupFilter; query: string; year: number | null };
export const NO_FILTERS: Filters = { group: "all", query: "", year: null };

export const select = (items: ResearchItem[], { group, query, year }: Filters) =>
  items.filter(
    (item) => (year === null || yearOf(item) === year) && matches(item, group, query),
  );

/** Splits a list into its years, newest first; items without a year come last. */
export function byYear(items: ResearchItem[]) {
  const years = new Map<number | null, ResearchItem[]>();
  for (const item of items) {
    const year = yearOf(item);
    years.set(year, [...(years.get(year) ?? []), item]);
  }
  return [...years].sort(([a], [b]) => (b ?? 0) - (a ?? 0));
}
