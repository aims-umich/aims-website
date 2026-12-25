import "server-only";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import type { Dossier } from "@/components/members/dossier";
import { dossierOf } from "@/components/members/dossier";
import { DEV_DOOR, isDevDoorOpen } from "@/lib/dev-door";
import { whoAmI } from "@/lib/supabase/identity";
import { canEditProfile } from "@/lib/supabase/rules";

export type EditorPageProps = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

/**
 * Lets the member whose page it is into the editor and its preview, and sends everybody
 * else to the profile. This is about the page only: saving asks again who it is.
 */
export async function enterEditor({
  params,
  searchParams,
}: EditorPageProps): Promise<{ slug: string; dossier: Dossier; query: string }> {
  const { slug } = await params;
  const isDoorOpen = isDevDoorOpen(
    process.env.NODE_ENV,
    (await headers()).get("host"),
    (await searchParams).door,
  );
  if (!isDoorOpen && !canEditProfile(await whoAmI(), slug))
    redirect(`/members/${encodeURIComponent(slug)}`);

  const dossier = await dossierOf(slug);
  if (!dossier) notFound();
  return { slug, dossier, query: isDoorOpen ? `?${new URLSearchParams(DEV_DOOR)}` : "" };
}
