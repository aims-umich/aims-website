// What the editor and the preview in its iframe tell each other. Both check that a message
// comes from this site and from the other one of the two; this checks what is in it.
import { OWN_FIELDS, type OwnProfile } from "../../../lib/supabase/rules.ts";

/** The groups of fields, in the order of the page. "admin" holds what only an admin changes. */
export const SECTIONS = [
  "photos",
  "headline",
  "biography",
  "interests",
  "education",
  "hometown",
  "links",
  "admin",
] as const;
export type Section = (typeof SECTIONS)[number];

const isSection = (value: unknown): value is Section =>
  (SECTIONS as readonly unknown[]).includes(value);

/** From the editor: the page as it would be, and the section somebody is working on. */
export type DraftMessage = { type: "aims-draft"; profile: OwnProfile; section: Section | null };
/** From the preview: it can take a draft now, or somebody pressed a part of the page. */
export type PreviewMessage = { type: "aims-ready" } | { type: "aims-edit"; section: Section };

const fieldsOf = (data: unknown) =>
  typeof data === "object" && data !== null ? (data as Record<string, unknown>) : {};

export function readPreviewMessage(data: unknown): PreviewMessage | null {
  const { type, section } = fieldsOf(data);
  if (type === "aims-ready") return { type };
  return type === "aims-edit" && isSection(section) ? { type, section } : null;
}

const LISTS: readonly string[] = ["interests", "education", "degrees"];

/** Only the fields that a member may change, each of the kind it has to be, or null. */
export function readDraftMessage(data: unknown): DraftMessage | null {
  const { type, profile, section } = fieldsOf(data);
  if (type !== "aims-draft") return null;
  const sent = fieldsOf(profile);
  const read: Record<string, unknown> = {};
  for (const field of OWN_FIELDS) {
    const value = sent[field];
    const fits = LISTS.includes(field)
      ? Array.isArray(value) && value.every((one) => typeof one === "string")
      : typeof value === "string";
    if (!fits) return null;
    read[field] = value;
  }
  return { type, profile: read as OwnProfile, section: isSection(section) ? section : null };
}
