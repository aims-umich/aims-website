import { unstable_cache } from "next/cache";
import { MEDIA_URL_PREFIX } from "@/lib/images/media";
import { getGalleryItems } from "@/lib/supabase/actions/media";
import type { GalleryItem, GalleryPhoto, Size } from "./photos";
import { fetchShape } from "./shape";

/** How long the photos may wait for their shapes, all together. */
const PATIENCE_MS = 2500;

/** This site's own address, never taken from the request, which could name any server. */
function trustedOrigin(): string | null {
  if (process.env.NODE_ENV === "development") {
    return `http://localhost:${process.env.PORT ?? 3000}`;
  }
  const production = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return production ? `https://${production}` : null;
}

/**
 * The shape of a stored photo, which the database does not hold. It is read through
 * /media, where the CDN has it, so this costs no Supabase egress. A stored path never
 * changes its picture, so each shape is remembered. A failure is not.
 */
const measure = unstable_cache(
  async (src: string): Promise<Size> => {
    const origin = trustedOrigin();
    if (!origin) throw new Error("No trusted address to read photos from");
    const url = new URL(src, origin);
    // Checked once more on the finished address, where any ".." has been resolved.
    if (url.origin !== new URL(origin).origin || !url.pathname.startsWith(MEDIA_URL_PREFIX)) {
      throw new Error(`Not a stored photo: ${src}`);
    }
    return fetchShape(url, AbortSignal.timeout(PATIENCE_MS));
  },
  ["gallery-photo-shape"],
);

/** Every photo with its shape. Null where that is not known: the browser finds it out. */
export async function getGallery(): Promise<GalleryPhoto[]> {
  const items: GalleryItem[] = await getGalleryItems();

  let timer: NodeJS.Timeout | undefined;
  const outOfTime = new Promise<null>((resolve) => {
    timer = setTimeout(resolve, PATIENCE_MS, null);
  });
  const shape = async ({ src }: GalleryItem) => {
    if (!src.startsWith(MEDIA_URL_PREFIX) || !trustedOrigin()) return null;
    return Promise.race([measure(src).catch(() => null), outOfTime]);
  };

  const photos = await Promise.all(items.map(async (item) => ({ item, size: await shape(item) })));
  clearTimeout(timer);
  return photos;
}
