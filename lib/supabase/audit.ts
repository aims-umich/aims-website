import "server-only";
import { whoAmI } from "./identity";
import { type Identity, type Refusal, refuse } from "./rules";
import type { createClient } from "./server";
import { createServiceClient, type ServiceClient } from "./service";
import { type AuditAction, type AuditEntity, changedFields, summaryOf, type Values } from "./trail";

/*
 * These are not server actions on purpose. An action is a public endpoint, and an endpoint
 * that writes the trail would let anyone forge it.
 */

const TABLE = "audit_log";
const PATIENCE_MS = 5000;

type SessionClient = Awaited<ReturnType<typeof createClient>>;
export type Change = {
  action: AuditAction;
  entity: AuditEntity;
  /** The id of the row, as text. */
  id: string;
  /** The caption of the photo or the name of the member. */
  name: unknown;
  /** Only the fields that changed. The id is added here. */
  before: Values | null;
  after: Values | null;
};

/** Null when it could not be written, for whatever reason. The server log says why. */
async function write(
  service: ServiceClient,
  actor: Identity,
  { action, entity, id, name, before, after }: Change,
): Promise<number | null> {
  const { data, error } = await service
    .from(TABLE)
    .insert({
      actor_email: actor.email,
      actor_slug: actor.member?.slug ?? null,
      actor_kind: actor.admin ? "admin" : "member",
      action,
      entity,
      entity_id: id,
      summary: summaryOf(action, entity, name, Object.keys(after ?? before ?? {})),
      before: before && { ...before, id },
      after: after && { ...after, id },
    })
    .select("id")
    .abortSignal(AbortSignal.timeout(PATIENCE_MS))
    .single<{ id: number }>();
  if (error) {
    console.error(
      `The audit trail was not written (has supabase/migrations/audit_log.sql been run?): ${action} ${entity} ${id}`,
      error,
    );
    return null;
  }
  return data.id;
}

/**
 * Makes a change only once the trail has it. Without an entry there is no change; a change
 * that fails leaves its entry, marked as failed. `change` answers with what went wrong, or null.
 */
export async function changeWithTrail(
  service: ServiceClient,
  actor: Identity,
  entry: Change,
  change: () => Promise<unknown>,
): Promise<Refusal | null> {
  const id = await write(service, actor, entry).catch((error) => {
    console.error("The audit trail was not written:", error);
    return null;
  });
  if (id === null) {
    return refuse(
      "unavailable",
      "Nothing was changed, because the change could not be written to the site's activity log. Try again, and tell an admin if it stays like this.",
    );
  }

  const problem = await change().catch((error: unknown) => error ?? new Error("Unknown error"));
  if (!problem) return null;

  console.error(`Error making a change (audit entry ${id}):`, problem);
  const { error } = await service.from(TABLE).update({ failed: true }).eq("id", id);
  if (error) console.error(`Audit entry ${id} is not marked as failed:`, error);
  return refuse("failed", "The change was not saved. Please try again.");
}

/** For a change that an admin has already made. Never throws, and never undoes it. */
export async function recordAdminChange(entry: Change, actor?: Identity): Promise<void> {
  try {
    const service = createServiceClient();
    const admin = actor ?? (await whoAmI());
    if (service && admin) await write(service, admin, entry);
    else console.error(`Not in the audit trail: ${entry.action} ${entry.entity} ${entry.id}`);
  } catch (error) {
    console.error("The audit trail was not written:", error);
  }
}

const TABLES = { member: "members", gallery: "gallery_items" } as const;
/** Finds a new row, whose id the database chose. */
const UNIQUE = { member: "slug", gallery: "src" } as const;
const nameOf = (entity: AuditEntity, row: Values) => (entity === "member" ? row.name : row.title);

/** The row as it is before an admin's save. Null when there is none, undefined when nobody can say. */
export async function rowBefore(
  supabase: SessionClient,
  entity: AuditEntity,
  id: unknown,
): Promise<Values | null | undefined> {
  if (!id) return null;
  try {
    const { data, error } = await supabase
      .from(TABLES[entity])
      .select("*")
      .eq("id", id)
      .maybeSingle<Values>();
    if (!error) return data;
    console.error("The audit trail cannot tell what was stored before:", error);
  } catch (error) {
    console.error("The audit trail cannot tell what was stored before:", error);
  }
  return undefined;
}

/** After an admin's upsert: what is new, or what differs. Nothing for a save that changed nothing. */
export async function recordAdminSave(
  supabase: SessionClient,
  entity: AuditEntity,
  before: Values | null | undefined,
  saved: Values,
): Promise<void> {
  try {
    const name = nameOf(entity, saved) ?? (before && nameOf(entity, before));
    if (before) {
      const changed = changedFields(before, saved);
      if (Object.keys(changed.after).length === 0) return;
      await recordAdminChange({ action: "update", entity, id: String(saved.id), name, ...changed });
      return;
    }
    let id = saved.id;
    if (!id) {
      const column = UNIQUE[entity];
      const { data } = await supabase
        .from(TABLES[entity])
        .select("id")
        .eq(column, saved[column])
        .maybeSingle<{ id: string }>();
      id = data?.id ?? "unknown";
    }
    await recordAdminChange({
      action: before === null ? "create" : "update",
      entity,
      id: String(id),
      name,
      before: null,
      after: saved,
    });
  } catch (error) {
    console.error("The audit trail was not written:", error);
  }
}

/** After an admin's delete. `row` is what was read before it. */
export async function recordAdminDelete(
  entity: AuditEntity,
  id: unknown,
  row: Values | null,
): Promise<void> {
  await recordAdminChange({
    action: "delete",
    entity,
    id: String(id),
    name: row && nameOf(entity, row),
    before: row,
    after: null,
  });
}
