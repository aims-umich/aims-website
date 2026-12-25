import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { unstable_cache, updateTag } from "next/cache";

/*
 * Everything the public pages show, read here and nowhere else. A table is read whole and
 * kept, so an ordinary page view does not reach Supabase, and when Supabase refuses or
 * cannot be reached the site goes on with what it read last.
 *
 * That rests on one rule: a read that fails throws. Next keeps the last good answer when a
 * refresh throws, but it would store an empty list like any other.
 */

/** How old the content may get when it is changed in Supabase itself. A save on the site shows at once. */
const CONTENT_SECONDS = 300;

/** A read that hangs is a read that failed. */
const PATIENCE_MS = 10_000;

/** The order is the database's, which sorts names its own way. The gallery has none. */
const READS = {
  members: (db: SupabaseClient) =>
    db.from("members").select("*").order("name", { ascending: true }),
  news: (db: SupabaseClient) =>
    db.from("news").select("*").order("timestamp", { ascending: false }),
  research: (db: SupabaseClient) =>
    db.from("research").select("*").order("timestamp", { ascending: false }),
  projects: (db: SupabaseClient) =>
    db.from("projects").select("*").order("created_at", { ascending: false }),
  gallery_items: (db: SupabaseClient) => db.from("gallery_items").select("*"),
  recent_research: (db: SupabaseClient) =>
    db.from("recent_research").select("*").order("created_at", { ascending: false }),
  // With the places at both ends, which are in map_locations.
  map_connections: (db: SupabaseClient) =>
    db.from("map_connections").select(`
      id,
      start:start_location_id(lat, lng, country),
      end:end_location_id(lat, lng, country)
    `),
};

export type ContentTable = keyof typeof READS;

const tagOf = (table: ContentTable) => `content:${table}`;

/**
 * Reads as a visitor who is not signed in. It never touches the cookies, which would make
 * every page that uses it wait for a request.
 */
const visitor = () =>
  createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });

/** All rows of a table, as they were last read. Throws when there is nothing to fall back on. */
export function readContent(table: ContentTable): Promise<any[]> {
  return unstable_cache(
    async (): Promise<any[]> => {
      const { data, error, status } = await READS[table](visitor()).abortSignal(
        AbortSignal.timeout(PATIENCE_MS),
      );
      if (error || !data) {
        throw new Error(`Could not read ${table} (${status}): ${error?.message}`, { cause: error });
      }
      return data;
    },
    ["content", table],
    { tags: [tagOf(table)], revalidate: CONTENT_SECONDS },
  )();
}

/**
 * For a server action, right after its write to the table has succeeded: the next read, and
 * every page made from the table, is fresh.
 */
export const refreshContent = (table: ContentTable) => updateTag(tagOf(table));
