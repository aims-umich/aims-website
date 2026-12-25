// What the editor of a member's own page holds, and how it becomes what the server takes.
// Pure, and with file extensions, because `npm test` loads it without a bundler.
import {
  type FieldErrors,
  OWN_FIELDS,
  type OwnProfile,
  ownProfileChanges,
  type OwnProfileInput,
  sameValue,
} from "../../../lib/supabase/rules.ts";
import { type Member, schoolsOf } from "../member.ts";

export type School = { school: string; degrees: string[] };

/** The fields of a page as they are edited: the degrees stand under their schools. */
export type Draft = Omit<OwnProfile, "education" | "degrees"> & { schools: School[] };

/** A picture that was chosen but not uploaded has an address of this browser only. */
export const isLocal = (address: string | null | undefined) => Boolean(address?.startsWith("blob:"));

export const draftOf = (member: Member): Draft => ({
  image_url: member.image_url ?? "",
  hero_image_url: member.hero_image_url ?? "",
  cover_focus: member.cover_focus ?? "",
  tagline: member.tagline ?? "",
  bio: member.bio ?? "",
  interests: member.interests ?? [],
  // A school always has a line to write a degree on.
  schools: schoolsOf(member).map(({ school, degrees }) => ({
    school,
    degrees: degrees.length > 0 ? degrees : [""],
  })),
  hometown: member.hometown ?? "",
  linkedin: member.linkedin ?? "",
  website: member.website ?? "",
  github: member.github ?? "",
  scholar: member.scholar ?? "",
});

/**
 * Schools as the two lists that are stored. The first degree belongs to the first school
 * and so on, and those left over to the last one. So a school with several degrees that is
 * not the last is repeated, which the page shows once. The places say where in the draft
 * each entry came from.
 */
export function listsOf(schools: readonly School[]) {
  const lists = {
    education: [] as string[],
    degrees: [] as string[],
    places: { education: [] as string[], degrees: [] as string[] },
  };
  schools.forEach(({ school, degrees }, i) => {
    const isLast = i === schools.length - 1;
    (degrees.length > 0 ? degrees : [""]).forEach((degree, j) => {
      if (j === 0 || !isLast) {
        lists.education.push(school);
        lists.places.education.push(`schools.${i}`);
      }
      lists.degrees.push(degree);
      lists.places.degrees.push(`schools.${i}.${j}`);
    });
  });
  return lists;
}

/** A blank interest is no interest. A blank school or degree is a mistake, so it stays. */
function profileOf({ schools, interests, ...fields }: Draft): OwnProfile {
  const { education, degrees } = listsOf(schools);
  return { ...fields, interests: interests.filter((one) => one.trim()), education, degrees };
}

/** The page as it would look now, without lines that nothing is written on yet. */
export const previewOf = (draft: Draft): OwnProfile =>
  profileOf({
    ...draft,
    schools: draft.schools
      .filter(({ school }) => school.trim())
      .map(({ school, degrees }) => ({ school, degrees: degrees.filter((one) => one.trim()) })),
  });

/** Only what differs from `base`, the draft of what is stored. Nothing for an untouched page. */
export function changesOf(draft: Draft, base: Draft): OwnProfileInput {
  const [now, before] = [profileOf(draft), profileOf(base)];
  const changes: OwnProfileInput = {};
  for (const field of OWN_FIELDS)
    if (!sameValue(now[field], before[field])) Object.assign(changes, { [field]: now[field] });
  // One is read by the other, and the stored form of either can differ from the one here.
  if (changes.education || changes.degrees)
    Object.assign(changes, { education: now.education, degrees: now.degrees });
  return changes;
}

export const isChanged = (draft: Draft, base: Draft) => Object.keys(changesOf(draft, base)).length > 0;

/** Errors by the server's names, as errors by the draft's: `degrees.3` may be `schools.1.0`. */
export function placed(errors: FieldErrors, draft: Draft): FieldErrors {
  const { education, degrees } = listsOf(draft.schools).places;
  const interests = draft.interests.flatMap((one, i) => (one.trim() ? [`interests.${i}`] : []));
  const places: Record<string, string[]> = { education, degrees, interests };
  return Object.fromEntries(
    Object.entries(errors).map(([key, message]) => {
      const [field, index] = key.split(".");
      if (index !== undefined) return [places[field]?.[Number(index)] ?? key, message];
      return [field === "education" || field === "degrees" ? "schools" : key, message];
    }),
  );
}

/** What the server would refuse, by the server's own rules. `row` is what is stored. */
export function problemsOf(draft: Draft, base: Draft, row: Member): FieldErrors {
  const changes = changesOf(draft, base);
  // These get their link when they are uploaded.
  if (isLocal(changes.image_url)) delete changes.image_url;
  if (isLocal(changes.hero_image_url)) delete changes.hero_image_url;
  const checked = ownProfileChanges(changes, row);
  return checked.ok ? {} : placed(checked.errors, draft);
}

/** The stored row after a save of `sent`, with the texts as the server tidied them. */
export function rowAfter(row: Member, sent: OwnProfileInput): Member {
  const checked = ownProfileChanges(sent, row);
  return checked.ok ? { ...row, ...checked.changes } : row;
}

const isSame = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const keysOf = (draft: Draft) => Object.keys(draft) as (keyof Draft)[];

/** The draft after a save: as it is stored now, except for what was typed meanwhile. */
export const rebase = (draft: Draft, sent: Draft, stored: Draft): Draft =>
  Object.assign(
    { ...stored },
    ...keysOf(stored)
      .filter((key) => !isSame(draft[key], sent[key]))
      .map((key) => ({ [key]: draft[key] })),
  );

/** What to remember of an unsaved draft. A photo cannot be: only this page has the file. */
export const keepOf = (draft: Draft, base: Draft): Partial<Draft> =>
  Object.assign(
    {},
    ...keysOf(draft)
      .filter((key) => !isSame(draft[key], base[key]))
      .filter((key) => !(typeof draft[key] === "string" && isLocal(draft[key])))
      .map((key) => ({ [key]: draft[key] })),
  );

const isTexts = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((one) => typeof one === "string");

const isSchools = (value: unknown): value is School[] =>
  Array.isArray(value) &&
  value.every((one) => typeof one?.school === "string" && isTexts(one.degrees));

/** Takes up what keepOf remembered, over what is stored now. Leaves out what makes no sense. */
export function resume(base: Draft, kept: unknown): Draft {
  if (typeof kept !== "object" || kept === null) return base;
  const draft = { ...base };
  for (const key of keysOf(base)) {
    const value = (kept as Record<string, unknown>)[key];
    const fits =
      key === "schools"
        ? isSchools(value)
        : key === "interests"
          ? isTexts(value)
          : typeof value === "string";
    if (fits) Object.assign(draft, { [key]: value });
  }
  return draft;
}
