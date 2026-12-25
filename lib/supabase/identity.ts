import "server-only";
import { isAdmin } from "./admin";
import { type Identity, memberForEmail, normalEmail, provenEmail } from "./rules";
import { createClient } from "./server";

type Row = { slug: string; name: string; status: string; email: string | null };

/**
 * Who is signed in, or null. A session proves an email address and nothing more: anyone
 * with a Google account can get one. Every action asks this again; none takes the browser's
 * word for it.
 */
export async function whoAmI(): Promise<Identity | null> {
  const supabase = await createClient();
  // Asks the auth server. The session in the cookie alone would be the browser's word.
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const email = provenEmail(user);
  if (!email) {
    // Rare enough to be worth a line: this person is signed in and gets no rights here.
    console.error("Signed in, but Google does not vouch for the address of the account:", {
      user: user.id,
      confirmed: Boolean(user.email_confirmed_at),
      identities: user.identities?.map(({ provider, identity_data }) => ({
        provider,
        verified: identity_data?.email_verified,
        isSameAddress: normalEmail(identity_data?.email) === normalEmail(user.email),
      })),
    });
    return null;
  }

  const [admin, members] = await Promise.all([
    isAdmin(supabase),
    // All of them, compared in rules.ts: a filter here would treat "_" as a wildcard, and
    // one row alone could not show that two members share the address.
    supabase.from("members").select("slug, name, status, email").returns<Row[]>(),
  ]);
  if (members.error) console.error("Error looking up the signed-in member:", members.error);

  const row = memberForEmail(email, members.data ?? []);
  return { email, admin, member: row && { slug: row.slug, name: row.name, status: row.status } };
}
