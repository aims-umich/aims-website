"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { toMediaUrl } from "@/lib/images/media";
import { type Change, changeWithTrail, recordAdminChange } from "../audit";
import { whoAmI } from "../identity";
import { readPicture, refuseTooMany, storePicture } from "../picture";
import {
  canManageGallery,
  galleryChanges,
  galleryFolder,
  type GalleryInput,
  type Identity,
  isPhotoId,
  type Refusal,
  refuse,
  type Result,
} from "../rules";
import { createClient } from "../server";
import { createServiceClient, type ServiceClient } from "../service";
import { changedFields } from "../trail";

/*
 * The gallery for everyone who may manage it. An admin writes with their own session, as
 * in media.ts, and the trail is best effort. A member writes with the service client, and
 * without an entry in the trail there is no change. A delete keeps the stored picture, so
 * that an admin can restore the photo.
 */

type Caller = { ok: true; me: Identity } & (
  | { isAdmin: true; client: Awaited<ReturnType<typeof createClient>> }
  | { isAdmin: false; client: ServiceClient }
);

async function caller(): Promise<Caller | Refusal> {
  const me = await whoAmI();
  if (!me) return refuse("signed-out", "Sign in to change the gallery.");
  if (!canManageGallery(me)) {
    return refuse(
      "not-allowed",
      me.member
        ? "The gallery is open to current members of the lab. Ask an admin to change it for you."
        : "The address you signed in with is not on any profile. Ask an admin to set your profile's email to it.",
    );
  }
  if (me.admin) return { ok: true, me, isAdmin: true, client: await createClient() };
  const client = createServiceClient();
  return client
    ? { ok: true, me, isAdmin: false, client }
    : refuse("unavailable", "Saving is not set up on this server yet. Please tell an admin.");
}

async function make(
  by: Caller,
  entry: Change,
  change: () => Promise<unknown>,
): Promise<Refusal | null> {
  if (!by.isAdmin) return changeWithTrail(by.client, by.me, entry, change);
  const problem = await change().catch((error: unknown) => error ?? new Error("Unknown error"));
  if (problem) {
    console.error("Error changing the gallery:", problem);
    return refuse("failed", "The change was not saved. Please try again.");
  }
  await recordAdminChange(entry, by.me);
  return null;
}

/** An update or delete that touched no row was not made: the photo is gone, or a row rule held. */
const notOne = ({ data, error }: { data: unknown[] | null; error: unknown }) =>
  error ?? (data?.length === 1 ? null : new Error(`${data?.length ?? 0} rows were changed`));

type Photo = Record<string, unknown> & { id: string; title: string | null };

async function findPhoto(by: Caller, id: unknown): Promise<{ ok: true; photo: Photo } | Refusal> {
  const gone = refuse("not-found", "This photo is not in the gallery any more.");
  if (!isPhotoId(id)) return gone;
  const { data, error } = await by.client
    .from("gallery_items")
    .select("*")
    .eq("id", id)
    .maybeSingle<Photo>();
  if (error) {
    console.error("Error reading a photo:", error);
    return refuse("failed", "The photo could not be read. Please try again.");
  }
  return data ? { ok: true, photo: data } : gone;
}

function refresh() {
  revalidatePath("/");
  revalidatePath("/gallery");
}

/**
 * Adds a photo. The picture comes with its fields in one call, so no path or link from the
 * browser is ever stored.
 * FormData: `file`, `title`, and if wanted `url` and, for admins, `is_homepage` ("true").
 */
export async function addGalleryPhoto(formData: FormData): Promise<Result<{ id: string }>> {
  const by = await caller();
  if (!by.ok) return by;
  if (!(formData instanceof FormData)) return refuse("invalid", "Choose a picture.");

  const checked = galleryChanges(
    by.me,
    {
      title: formData.get("title"),
      url: formData.get("url"),
      is_homepage: formData.get("is_homepage") === "true",
    },
    null,
  );
  if (!checked.ok) return refuse("invalid", "Some fields need another look.", checked.errors);
  const folder = galleryFolder(by.me);
  if (!folder) {
    console.error(`The slug "${by.me.member?.slug}" cannot be a folder name.`);
    return refuse("unavailable", "Your page's address does not allow uploads. Please tell an admin.");
  }

  const tooMany = by.isAdmin ? null : await refuseTooMany(by.client, folder);
  if (tooMany) return tooMany;
  const read = await readPicture(formData.get("file"));
  if (!read.ok) return read;

  const id = randomUUID();
  const path = `${folder}/${Date.now()}-${id.slice(0, 8)}.${read.picture.extension}`;
  const photo = { src: toMediaUrl(path), title: "", url: null, is_homepage: false, ...checked.changes };
  const refusal = await make(
    by,
    { action: "create", entity: "gallery", id, name: photo.title, before: null, after: photo },
    async () => {
      const problem = await storePicture(by.client, path, read.picture);
      if (problem) return problem;
      const { error } = await by.client.from("gallery_items").insert({ id, ...photo });
      // Nothing shows this file, and it was made a moment ago.
      if (error) await by.client.storage.from("media").remove([path]);
      return error;
    },
  );
  if (refusal) return refusal;
  refresh();
  return { ok: true, id };
}

/** Changes the caption or the link of any photo, and for admins whether the home page shows it. */
export async function updateGalleryPhoto(id: string, input: GalleryInput): Promise<Result> {
  const by = await caller();
  if (!by.ok) return by;
  const found = await findPhoto(by, id);
  if (!found.ok) return found;
  const { photo } = found;

  const checked = galleryChanges(by.me, input, photo);
  if (!checked.ok) return refuse("invalid", "Some fields need another look.", checked.errors);
  const { changes } = checked;
  if (Object.keys(changes).length === 0) return { ok: true };

  const refusal = await make(
    by,
    {
      action: "update",
      entity: "gallery",
      id: photo.id,
      name: photo.title,
      ...changedFields(photo, changes),
    },
    async () =>
      notOne(
        await by.client.from("gallery_items").update(changes).eq("id", photo.id).select("id"),
      ),
  );
  if (refusal) return refusal;
  refresh();
  return { ok: true };
}

/** Takes any photo out of the gallery. Its picture stays stored, and an admin can restore it. */
export async function removeGalleryPhoto(id: string): Promise<Result> {
  const by = await caller();
  if (!by.ok) return by;
  const found = await findPhoto(by, id);
  if (!found.ok) return found;
  const { photo } = found;

  const refusal = await make(
    by,
    {
      action: "delete",
      entity: "gallery",
      id: photo.id,
      name: photo.title,
      before: photo,
      after: null,
    },
    async () =>
      notOne(await by.client.from("gallery_items").delete().eq("id", photo.id).select("id")),
  );
  if (refusal) return refusal;
  refresh();
  return { ok: true };
}
