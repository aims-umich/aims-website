/** What an entry of the audit trail says. No server imports: `npm test` and the page use it. */
import { sameValue } from "./rules.ts";

export type AuditAction = "create" | "update" | "delete" | "restore";
export type AuditEntity = "member" | "gallery";
export type Values = Record<string, unknown>;

/** The names of the stored fields, as they read inside a sentence. */
export const FIELD_LABELS: Record<string, string> = {
  image_url: "portrait",
  hero_image_url: "cover photo",
  cover_focus: "focal point of the cover",
  tagline: "tagline",
  bio: "biography",
  interests: "interests",
  education: "schools",
  degrees: "degrees",
  hometown: "hometown",
  linkedin: "LinkedIn",
  website: "website",
  github: "GitHub",
  scholar: "Google Scholar",
  name: "name",
  email: "email",
  status: "status",
  role: "role",
  joined_date: "joined date",
  department: "department",
  slug: "page address",
  src: "picture",
  title: "caption",
  url: "link",
  is_homepage: "show on homepage",
};

export const labelOf = (field: string) => FIELD_LABELS[field] ?? field.replaceAll("_", " ");

/** The fields of `written` that differ from the stored row, before and after. */
export function changedFields(stored: Values, written: Values): { before: Values; after: Values } {
  const before: Values = {};
  const after: Values = {};
  for (const [field, value] of Object.entries(written)) {
    if (value === undefined || sameValue(value, stored[field])) continue;
    before[field] = stored[field] ?? null;
    after[field] = value;
  }
  return { before, after };
}

const VERBS: Record<AuditAction, string> = {
  create: "Added",
  update: "Changed",
  delete: "Deleted",
  restore: "Restored",
};

const shorten = (text: string) => (text.length > 80 ? `${text.slice(0, 79).trimEnd()}…` : text);

/** One line for people. `name` is the caption of the photo or the name of the member. */
export function summaryOf(
  action: AuditAction,
  entity: AuditEntity,
  name: unknown,
  fields: readonly string[],
): string {
  if (action === "update" && fields.length > 0) {
    const [first, second] = fields.map(labelOf);
    if (fields.length === 1) return `Changed ${first}`;
    if (fields.length === 2) return `Changed ${first} and ${second}`;
    return `Changed ${first} and ${fields.length - 1} other fields`;
  }
  const title = typeof name === "string" ? shorten(name.trim()) : "";
  if (entity === "gallery") return `${VERBS[action]} ${title ? `the photo "${title}"` : "a photo"}`;
  return `${VERBS[action]} ${title ? `the profile of ${title}` : "a profile"}`;
}
