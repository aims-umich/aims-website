import type { createClient } from "./server";

type ServerClient = Awaited<ReturnType<typeof createClient>>;

/** True when the signed-in user's email is listed in the `admins` table. */
export async function isAdmin(supabase: ServerClient): Promise<boolean> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user?.email) return false;

  const { data: admin, error } = await supabase
    .from("admins")
    .select("email")
    .eq("email", user.email)
    .maybeSingle();

  if (error) {
    console.error("Admin check error:", error);
    return false;
  }
  return Boolean(admin);
}

/**
 * Throws unless the caller is a signed-in admin. Every server action that
 * writes or deletes calls this first: a server action is a public endpoint, so
 * the check cannot be left to the page that renders the button.
 */
export async function requireAdmin(supabase: ServerClient): Promise<void> {
  if (!(await isAdmin(supabase))) throw new Error("Unauthorized");
}
