import "server-only";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";

/**
 * A client that no row rule of the database holds back. Ask lib/supabase/rules.ts first,
 * then use it for that one thing. It carries no session and no cookies, so whoever is
 * signed in cannot replace the key. "server-only" fails the build if a client component
 * imports this file, directly or through another one.
 *
 * Null when the server has no SUPABASE_SERVICE_ROLE_KEY: only what needs it is refused.
 */
export function createServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) {
    console.error("SUPABASE_SERVICE_ROLE_KEY is not set: members cannot save, and nothing is audited.");
    return null;
  }
  return createSupabaseClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { fetch: (input, init) => fetch(input, { ...init, cache: "no-store" }) },
  });
}

export type ServiceClient = NonNullable<ReturnType<typeof createServiceClient>>;
