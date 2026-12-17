import {
  MEDIA_CACHE_SECONDS,
  isSafeMediaPath,
  readMediaFromDisk,
  supabaseMediaUrl,
  writeMediaToDisk,
} from "@/lib/images/media";

const CONTENT_TYPES: Record<string, string> = {
  gif: "image/gif",
  jpeg: "image/jpeg",
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
};

const onVercel = Boolean(process.env.VERCEL);

function notFound() {
  return new Response("Not found", { status: 404, headers: { "Cache-Control": "no-store" } });
}

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const mediaPath = (await params).path.join("/");
  const contentType = CONTENT_TYPES[mediaPath.split(".").pop()!.toLowerCase()];
  if (!contentType || !isSafeMediaPath(mediaPath)) return notFound();

  let data = onVercel ? null : await readMediaFromDisk(mediaPath);
  if (!data) {
    // A deployment clears the CDN cache. "force-cache" saves most images from being
    // downloaded again after it; entries over 2 MB encoded (about 1.5 MB) are not kept.
    const upstream = await fetch(supabaseMediaUrl(mediaPath), {
      cache: onVercel ? "force-cache" : "no-store",
    });
    if (upstream.status >= 500 || upstream.status === 402 || upstream.status === 429) {
      return new Response("Image storage is unavailable", {
        status: 502,
        headers: { "Cache-Control": "no-store" },
      });
    }
    if (!upstream.ok) return notFound();
    data = Buffer.from(await upstream.arrayBuffer());
    if (!onVercel) await writeMediaToDisk(mediaPath, data);
  }

  return new Response(new Uint8Array(data), {
    headers: {
      "Content-Type": contentType,
      "Cache-Control": `public, max-age=${MEDIA_CACHE_SECONDS}, s-maxage=${MEDIA_CACHE_SECONDS}, immutable`,
      "X-Content-Type-Options": "nosniff",
    },
  });
}
