"use server";

import { revalidatePath } from "next/cache";
import { mediaPathFromUrl, toMediaUrl } from "@/lib/images/media";
import { changeWithTrail } from "../audit";
import { whoAmI } from "../identity";
import { isStored, readPicture, refuseTooMany, storePicture } from "../picture";
import {
  canEditProfile,
  type Identity,
  isPictureKind,
  memberForEmail,
  type OwnField,
  ownFolder,
  ownPictureName,
  ownProfileChanges,
  type OwnProfileInput,
  type Refusal,
  refuse,
  type Result,
} from "../rules";
import { createServiceClient, type ServiceClient } from "../service";
import { changedFields } from "../trail";

type Row = { id: string; slug: string; name: string; email: string | null };

/** The caller's own row, found by the email of the session and by nothing the browser sent. */
async function ownRow(): Promise<
  { ok: true; me: Identity; service: ServiceClient; row: Row } | Refusal
> {
  const me = await whoAmI();
  if (!me) return refuse("signed-out", "Sign in to edit your page.");
  if (!me.member) {
    return refuse(
      "not-allowed",
      "The address you signed in with is not on any profile. Ask an admin to set your profile's email to it.",
    );
  }

  const service = createServiceClient();
  if (!service) {
    return refuse("unavailable", "Saving is not set up on this server yet. Please tell an admin.");
  }
  const { data, error } = await service.from("members").select("*").returns<Row[]>();
  if (error) {
    console.error("Error reading the member's own row:", error);
    return refuse("failed", "Your page could not be read. Please try again.");
  }
  const row = memberForEmail(me.email, data);
  if (!row || !canEditProfile(me, row.slug)) return refuse("not-allowed", "This is not your page.");
  return { ok: true, me, service, row };
}

/**
 * Saves the member's own page, live at once. Fields that are left out stay as they are.
 * `saved` is what changed; `unavailable` was filled in, but the table has no column for it yet.
 */
export async function saveOwnProfile(
  input: OwnProfileInput,
): Promise<Result<{ saved: OwnField[]; unavailable: OwnField[] }>> {
  const own = await ownRow();
  if (!own.ok) return own;
  const { me, service, row } = own;

  const checked = ownProfileChanges(input, row);
  if (!checked.ok) return refuse("invalid", "Some fields need another look.", checked.errors);
  const { changes, unavailable } = checked;
  if (unavailable.length > 0) {
    console.error(
      `The members table has no column for ${unavailable.join(", ")}: run supabase/migrations/member_profile_fields.sql`,
    );
  }
  const saved = Object.keys(changes) as OwnField[];
  if (saved.length === 0) return { ok: true, saved, unavailable };

  for (const field of ["image_url", "hero_image_url"] as const) {
    const path = changes[field] && mediaPathFromUrl(changes[field]);
    if (path && !(await isStored(service, path))) {
      const message = "This picture did not arrive. Please choose it again.";
      return refuse("invalid", message, { [field]: message });
    }
  }

  const refusal = await changeWithTrail(
    service,
    me,
    { action: "update", entity: "member", id: row.id, name: row.name, ...changedFields(row, changes) },
    async () => {
      // An update by id, not an upsert: a member can never create a row.
      const { data, error } = await service
        .from("members")
        .update(changes)
        .eq("id", row.id)
        .select("id");
      return error ?? (data.length === 1 ? null : new Error(`${data.length} rows were changed`));
    },
  );
  if (refusal) return refusal;

  revalidatePath("/");
  revalidatePath("/members");
  revalidatePath(`/members/${row.slug}`);
  return { ok: true, saved, unavailable };
}

/**
 * Stores a picture for the member's own page and answers with its link, which
 * saveOwnProfile then accepts. The page does not change yet.
 * FormData: `kind` ("portrait" or "cover") and `file`.
 */
export async function uploadOwnImage(formData: FormData): Promise<Result<{ url: string }>> {
  const own = await ownRow();
  if (!own.ok) return own;
  const { service, row } = own;

  const kind = formData instanceof FormData ? formData.get("kind") : null;
  if (!isPictureKind(kind)) return refuse("invalid", "Say whether it is a portrait or a cover.");
  const folder = ownFolder(row.slug);
  if (!folder) {
    console.error(`The slug "${row.slug}" cannot be a folder name.`);
    return refuse("unavailable", "Your page's address does not allow uploads. Please tell an admin.");
  }

  const tooMany = await refuseTooMany(service, folder);
  if (tooMany) return tooMany;
  const read = await readPicture(formData.get("file"));
  if (!read.ok) return read;

  const path = `${folder}/${ownPictureName(kind, Date.now(), read.picture.extension)}`;
  const problem = await storePicture(service, path, read.picture);
  if (problem) {
    console.error("Error storing a member's picture:", problem);
    return refuse("failed", "The picture was not uploaded. Please try again.");
  }
  return { ok: true, url: toMediaUrl(path) };
}
