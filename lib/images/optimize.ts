import sharp from "sharp";

// Longest edge in pixels: the widest layout at 2x density.
const MAX_EDGE = 2560;
const PHOTO_QUALITY = 90;
// Compressing a small file saves almost nothing and shows most, so leave those alone.
const KEEP_BELOW_BYTES = 300_000;
const MAX_LOSSLESS_BYTES = 1_000_000;

export interface OptimizedImage {
  data: Buffer;
  contentType: string;
  extension: string;
}

/**
 * Makes a web-sized WebP copy with no visible quality loss.
 * Returns null when the original should be stored as it is.
 */
export async function optimizeImage(input: Buffer): Promise<OptimizedImage | null> {
  const { width, height, format, pages = 1 } = await sharp(input).metadata();
  if (pages > 1) return null; // animated
  if (input.length <= KEEP_BELOW_BYTES && Math.max(width, height) <= MAX_EDGE) return null;

  const resized = sharp(input)
    // Apply the camera's EXIF orientation, which is dropped with the metadata.
    .rotate()
    .resize({
      width: MAX_EDGE,
      height: MAX_EDGE,
      fit: "inside",
      withoutEnlargement: true,
    });

  let data: Buffer | null = null;
  if (format === "png") {
    // Keeps the sharp edges of diagrams and text. Photos saved as PNG are too big for it.
    const lossless = await resized.clone().webp({ lossless: true }).toBuffer();
    if (lossless.length <= MAX_LOSSLESS_BYTES) data = lossless;
  }
  data ??= await resized
    .webp({ quality: PHOTO_QUALITY, smartSubsample: true })
    .toBuffer();

  if (data.length >= input.length) return null;
  return { data, contentType: "image/webp", extension: "webp" };
}

export function replaceExtension(path: string, extension: string): string {
  return `${path.replace(/\.[^./]+$/, "")}.${extension}`;
}
