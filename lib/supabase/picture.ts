import "server-only";
import sharp from "sharp";
import { MEDIA_CACHE_SECONDS } from "@/lib/images/media";
import { optimizeImage } from "@/lib/images/optimize";
import {
  MAX_UPLOAD_BYTES,
  MAX_UPLOAD_PIXELS,
  mayUploadMore,
  MAX_UPLOADS_PER_DAY,
  type PictureExtension,
  type Refusal,
  refuse,
} from "./rules";
import type { ServiceClient } from "./service";

export type Picture = { data: Buffer; contentType: string; extension: PictureExtension };

/** What the bytes may be. The name and the type that come with a file are the sender's word. */
const FORMATS: Record<string, Pick<Picture, "contentType" | "extension">> = {
  jpeg: { contentType: "image/jpeg", extension: "jpg" },
  png: { contentType: "image/png", extension: "png" },
  webp: { contentType: "image/webp", extension: "webp" },
};

const NOT_A_PICTURE = "This is not a picture the site can use. Choose a JPEG, PNG or WebP file.";
const invalid = (message: string) => refuse("invalid", message, { file: message });

/** Turns an uploaded file into a web-sized picture, or says why not. */
export async function readPicture(
  file: unknown,
): Promise<{ ok: true; picture: Picture } | Refusal> {
  if (!(file instanceof File) || file.size === 0) return invalid("Choose a picture.");
  if (file.size > MAX_UPLOAD_BYTES)
    return invalid(`This picture is too large. The most is ${MAX_UPLOAD_BYTES / 1_000_000} MB.`);

  try {
    const input = Buffer.from(await file.arrayBuffer());
    // Reads the header only, so a small file cannot unpack into a huge one before the check.
    const { format, width, height, pages = 1, exif } = await sharp(input).metadata();
    const kind = format && FORMATS[format];
    if (!kind || !width || !height || pages > 1) return invalid(NOT_A_PICTURE);
    if (width * height > MAX_UPLOAD_PIXELS)
      return invalid("This picture has too many pixels. Make it smaller first.");

    const optimized = await optimizeImage(input);
    if (optimized)
      return { ok: true, picture: { ...optimized, extension: optimized.extension as PictureExtension } };
    // Kept as it is, unless a camera wrote into it: that can say where the photo was taken.
    if (!exif) return { ok: true, picture: { data: input, ...kind } };
    const data = await sharp(input).rotate().webp({ quality: 90, smartSubsample: true }).toBuffer();
    return { ok: true, picture: { data, ...FORMATS.webp } };
  } catch (error) {
    console.error("An uploaded picture could not be read:", error);
    return invalid(NOT_A_PICTURE);
  }
}

/** Refuses when this folder got too many uploads in a day. */
export async function refuseTooMany(service: ServiceClient, folder: string): Promise<Refusal | null> {
  const { data, error } = await service.storage.from("media").list(folder, {
    limit: MAX_UPLOADS_PER_DAY,
    sortBy: { column: "created_at", order: "desc" },
  });
  if (error) {
    console.error("Error counting uploads:", error);
    return refuse("failed", "The picture was not uploaded. Please try again.");
  }
  if (mayUploadMore(data.map(({ name }) => name), Date.now())) return null;
  return refuse(
    "not-allowed",
    `That is ${MAX_UPLOADS_PER_DAY} pictures in a day, which is the most. Please go on tomorrow.`,
  );
}

/** Stores a picture under a new path. Answers with what went wrong, or null. */
export async function storePicture(
  client: Pick<ServiceClient, "storage">,
  path: string,
  { data, contentType }: Picture,
): Promise<unknown> {
  const { error } = await client.storage.from("media").upload(path, data, {
    // Stored pictures are cached for a year, so one is never overwritten.
    upsert: false,
    contentType,
    cacheControl: MEDIA_CACHE_SECONDS,
  });
  return error;
}

/** False when it is not there, null when nobody can say. */
export async function isStored(
  client: Pick<ServiceClient, "storage">,
  path: string,
): Promise<boolean | null> {
  try {
    return (await client.storage.from("media").exists(path)).data;
  } catch (error) {
    console.error("Error looking for a stored picture:", error);
    return null;
  }
}
