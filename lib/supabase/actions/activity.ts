"use server";

import { revalidatePath } from "next/cache";
import { mediaPathFromUrl } from "@/lib/images/media";
import { requireAdmin } from "../admin";
import { recordAdminChange } from "../audit";
import { isStored } from "../picture";
import { type Refusal, refuse, type Result } from "../rules";
import { createClient } from "../server";
import { createServiceClient, type ServiceClient } from "../service";
import type { AuditAction, AuditEntity, Values } from "../trail";

const PAGE_SIZE = 25;

type Row = {
  id: number;
  at: string;
  actor_email: string;
  actor_slug: string | null;
  actor_kind: "admin" | "member";
  action: AuditAction;
  entity: AuditEntity;
  entity_id: string;
  summary: string;
  before: Values | null;
  after: Values | null;
  failed: boolean;
};

export type ActivityEntry = {
  id: number;
  /** ISO time. */
  at: string;
  /** `slug` and `name` are null for somebody without a profile (any more). */
  actor: { email: string; kind: "admin" | "member"; slug: string | null; name: string | null };
  action: AuditAction;
  entity: AuditEntity;
  entityId: string;
  /** The member the entry is about, while they have a profile. Null for photos. */
  profile: { slug: string; name: string } | null;
  summary: string;
  /** The fields that changed, by column name (see FIELD_LABELS), plus `id`. */
  before: Values | null;
  after: Values | null;
  /** Written down, but the change was then not made. */
  failed: boolean;
  /** A deleted photo that restoreGalleryPhoto can bring back now. */
  restorable: boolean;
};

export type ActivityPage = {
  entries: ActivityEntry[];
  /** Counted from 1, and within `pageCount` whatever was asked for. */
  page: number;
  pageCount: number;
  total: number;
};

type SessionClient = Awaited<ReturnType<typeof createClient>>;

async function adminOnly(): Promise<
  { ok: true; supabase: SessionClient; service: ServiceClient } | Refusal
> {
  const supabase = await createClient();
  try {
    await requireAdmin(supabase);
  } catch {
    return refuse("not-allowed", "Only admins can see the activity.");
  }
  const service = createServiceClient();
  return service
    ? { ok: true, supabase, service }
    : refuse(
        "unavailable",
        "The activity needs SUPABASE_SERVICE_ROLE_KEY in the server's environment. Changes are not recorded without it.",
      );
}

const unreadable = (error: unknown) => {
  console.error("Error reading the audit trail:", error);
  return refuse(
    "unavailable",
    "The activity could not be read. If it never worked, run supabase/migrations/audit_log.sql in Supabase.",
  );
};

/** Ids of deleted photos that are not back yet and whose picture is still stored. */
async function restorableIn(service: ServiceClient, rows: Row[]): Promise<Set<number>> {
  const deleted = rows.filter(
    ({ action, entity, failed, before }) =>
      action === "delete" && entity === "gallery" && !failed && typeof before?.src === "string",
  );
  if (deleted.length === 0) return new Set();
  const { data, error } = await service.from("gallery_items").select("id, src");
  if (error) {
    console.error("Error reading the gallery:", error);
    return new Set();
  }
  const ids = new Set(data.map(({ id }) => id));
  const pictures = new Set(data.map(({ src }) => src));
  const possible = await Promise.all(
    deleted.map(async (row) => {
      const src = row.before!.src as string;
      if (ids.has(row.entity_id) || pictures.has(src)) return null;
      const path = mediaPathFromUrl(src);
      return !path || (await isStored(service, path)) ? row.id : null;
    }),
  );
  return new Set(possible.filter((id) => id !== null));
}

/** The trail, newest first, 25 entries a page. For admins only. */
export async function getActivity(page: number = 1): Promise<Result<ActivityPage>> {
  const by = await adminOnly();
  if (!by.ok) return by;
  const { service } = by;

  const { count, error: countError } = await service
    .from("audit_log")
    .select("id", { count: "exact", head: true });
  if (countError || count === null) return unreadable(countError);
  const pageCount = Math.max(1, Math.ceil(count / PAGE_SIZE));
  const shown = Number.isInteger(page) ? Math.min(Math.max(page, 1), pageCount) : 1;
  const start = (shown - 1) * PAGE_SIZE;

  const [entries, members] = await Promise.all([
    service
      .from("audit_log")
      .select("*")
      .order("at", { ascending: false })
      .order("id", { ascending: false })
      .range(start, start + PAGE_SIZE - 1)
      .returns<Row[]>(),
    service.from("members").select("id, slug, name"),
  ]);
  if (entries.error) return unreadable(entries.error);
  if (members.error) console.error("Error naming the people in the trail:", members.error);
  const people = members.data ?? [];
  const restorable = await restorableIn(service, entries.data);

  return {
    ok: true,
    page: shown,
    pageCount,
    total: count,
    entries: entries.data.map((row) => {
      const actor = people.find(({ slug }) => slug === row.actor_slug);
      const about = row.entity === "member" && people.find(({ id }) => id === row.entity_id);
      return {
        id: row.id,
        at: row.at,
        actor: {
          email: row.actor_email,
          kind: row.actor_kind,
          slug: actor?.slug ?? null,
          name: actor?.name ?? null,
        },
        action: row.action,
        entity: row.entity,
        entityId: row.entity_id,
        profile: about ? { slug: about.slug, name: about.name } : null,
        summary: row.summary,
        before: row.before,
        after: row.after,
        failed: row.failed,
        restorable: restorable.has(row.id),
      };
    }),
  };
}

/** Puts a deleted photo back as it was. Takes the id of the entry; what to restore is read here. */
export async function restoreGalleryPhoto(entryId: number): Promise<Result> {
  const by = await adminOnly();
  if (!by.ok) return by;
  const { supabase, service } = by;
  const gone = refuse("not-found", "There is no deleted photo to restore here.");
  if (!Number.isSafeInteger(entryId) || entryId < 1) return gone;

  const { data: row, error } = await service
    .from("audit_log")
    .select("*")
    .eq("id", entryId)
    .maybeSingle<Row>();
  if (error) return unreadable(error);
  if (!row) return gone;
  if (!(await restorableIn(service, [row])).has(row.id)) {
    return refuse(
      "not-found",
      "This photo cannot be restored: it is back in the gallery already, or its picture was deleted with it.",
    );
  }

  const { id, src, title, url, is_homepage, created_at } = row.before!;
  const photo = { src, title, url, is_homepage, created_at };
  const { error: insertError } = await supabase.from("gallery_items").insert({ id, ...photo });
  if (insertError) {
    console.error("Error restoring a photo:", insertError);
    return refuse("failed", "The photo was not restored. Please try again.");
  }
  await recordAdminChange({
    action: "restore",
    entity: "gallery",
    id: row.entity_id,
    name: title,
    before: null,
    after: photo,
  });

  revalidatePath("/");
  revalidatePath("/gallery");
  return { ok: true };
}
