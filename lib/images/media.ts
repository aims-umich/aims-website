import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import { homedir } from "node:os";
import { dirname, join } from "node:path";

/**
 * Images in the Supabase "media" bucket are always linked as /media/<path>, never by
 * their Supabase URL. app/media/[...path]/route.ts serves them through the Vercel CDN,
 * and from a folder on disk everywhere else, so page views do not use Supabase egress.
 */
export const MEDIA_URL_PREFIX = "/media/";

// One year. Safe because every stored path is unique: a changed image gets a new path.
export const MEDIA_CACHE_SECONDS = "31536000";

export function toMediaUrl(mediaPath: string): string {
  return MEDIA_URL_PREFIX + mediaPath.split("/").map(encodeURIComponent).join("/");
}

export function supabaseMediaUrl(mediaPath: string): string {
  const encoded = mediaPath.split("/").map(encodeURIComponent).join("/");
  return `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/media/${encoded}`;
}

/** Bucket path of a stored image, or null for files in public/ and other sites. */
export function mediaPathFromUrl(url: string): string | null {
  const prefixes = [MEDIA_URL_PREFIX, supabaseMediaUrl("")];
  const prefix = prefixes.find((candidate) => url.startsWith(candidate));
  return prefix ? decodeURIComponent(url.slice(prefix.length)) : null;
}

export function isSafeMediaPath(mediaPath: string): boolean {
  return mediaPath
    .split("/")
    .every((part) => part !== "" && part !== "." && part !== ".." && !/[\\\0]/.test(part));
}

// In the home folder, so every checkout and worktree shares it and a clean build keeps it.
function diskPath(mediaPath: string): string {
  return join(homedir(), ".cache", "aims-website", "media", mediaPath);
}

export async function readMediaFromDisk(mediaPath: string): Promise<Buffer | null> {
  return readFile(diskPath(mediaPath)).catch(() => null);
}

export async function writeMediaToDisk(mediaPath: string, data: Buffer): Promise<void> {
  const target = diskPath(mediaPath);
  const temporary = `${target}.${process.pid}-${Math.random().toString(36).slice(2)}`;
  await mkdir(dirname(target), { recursive: true });
  // Rename is atomic, so a parallel request never reads half a file.
  await writeFile(temporary, data);
  await rename(temporary, target);
}
