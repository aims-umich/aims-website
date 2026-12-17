import sharp from "sharp";

// Longest edge in pixels. Covers a full-width photo on a large screen.
const MAX_EDGE = 1920;
const WEBP_QUALITY = 80;

// One year. Safe because every stored path is unique: a changed image gets a new URL.
export const MEDIA_CACHE_SECONDS = "31536000";

export interface OptimizedImage {
  data: Buffer;
  contentType: string;
  extension: string;
}

/**
 * Shrinks a photo to web size and converts it to WebP.
 * Returns null when the original should be stored as it is: animated images,
 * and images that are already smaller than the converted copy.
 */
export async function optimizeImage(input: Buffer): Promise<OptimizedImage | null> {
  const { pages = 1 } = await sharp(input).metadata();
  if (pages > 1) return null;

  const data = await sharp(input)
    // Apply the camera's EXIF orientation, which is dropped with the metadata.
    .rotate()
    .resize({
      width: MAX_EDGE,
      height: MAX_EDGE,
      fit: "inside",
      withoutEnlargement: true,
    })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();

  if (data.length >= input.length) return null;
  return { data, contentType: "image/webp", extension: "webp" };
}

export function replaceExtension(path: string, extension: string): string {
  return `${path.replace(/\.[^./]+$/, "")}.${extension}`;
}
