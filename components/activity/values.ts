// How a stored value reads in the activity. Pure: `npm test` loads it without a bundler.
import { labelOf, type Values } from "../../lib/supabase/trail.ts";

const PICTURES = ["src", "image_url", "hero_image_url"];

/** Fields of the row that say nothing to people. */
const HIDDEN = ["id", "created_at", "updated_at"];

export type Shown = { kind: "nothing" } | { kind: "text" | "picture"; text: string };

/** Anything may be stored, so an address counts as a picture only when it is on this site. */
export function shownValue(field: string, value: unknown): Shown {
  if (value === null || value === undefined || value === "") return { kind: "nothing" };
  if (typeof value === "boolean") return { kind: "text", text: value ? "Yes" : "No" };
  if (Array.isArray(value))
    return value.length > 0 ? { kind: "text", text: value.map(String).join("\n") } : { kind: "nothing" };
  const text = typeof value === "object" ? JSON.stringify(value) : String(value);
  const isPicture = PICTURES.includes(field) && /^\/(?![/\\])/.test(text);
  return { kind: isPicture ? "picture" : "text", text };
}

export type FieldChange = { field: string; label: string; old: Shown; now: Shown };

/** One line for every field that differs, or that was there before or is there now. */
export function fieldChanges(before: Values | null, after: Values | null): FieldChange[] {
  const fields = [...new Set([...Object.keys(before ?? {}), ...Object.keys(after ?? {})])];
  return fields
    .filter((field) => !HIDDEN.includes(field))
    .map((field) => {
      const label = labelOf(field);
      return {
        field,
        label: label.charAt(0).toUpperCase() + label.slice(1),
        old: shownValue(field, before?.[field]),
        now: shownValue(field, after?.[field]),
      };
    })
    .filter(({ old, now }) => old.kind !== "nothing" || now.kind !== "nothing");
}

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 365 * 24 * 60 * 60],
  ["month", 30 * 24 * 60 * 60],
  ["week", 7 * 24 * 60 * 60],
  ["day", 24 * 60 * 60],
  ["hour", 60 * 60],
  ["minute", 60],
];

/** "3 hours ago". A clock that is a little off never puts a change in the future. */
export function timeAgo(at: string, now: number): string {
  const seconds = Math.max(0, (now - Date.parse(at)) / 1000);
  const unit = UNITS.find(([, length]) => seconds >= length);
  if (!unit) return "just now";
  return new Intl.RelativeTimeFormat("en", { numeric: "auto" }).format(
    -Math.floor(seconds / unit[1]),
    unit[0],
  );
}
