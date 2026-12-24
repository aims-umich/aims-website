import sharp from "sharp";
import type { Size } from "./photos";

/** Enough of a photo to hold its dimensions, color profile and orientation. */
const HEAD_BYTES = 64 * 1024;
/** No stored photo comes near this, so a larger claim in a file is not believed. */
const MOST_BYTES = 32 * 1024 * 1024;

/** The width and height of the photo at this address, the way up it is shown. */
export async function fetchShape(url: URL, signal: AbortSignal): Promise<Size> {
  const start = await get(url, signal, { Range: `bytes=0-${HEAD_BYTES - 1}` });
  const head = standIn(await firstBytes(start));
  if (head) {
    const size = await shapeOf(head).catch(() => null);
    if (size) return size;
  }
  const whole = await get(url, signal);
  return shapeOf(Buffer.from(await whole.arrayBuffer()));
}

async function get(url: URL, signal: AbortSignal, headers?: HeadersInit) {
  const response = await fetch(url, { cache: "no-store", signal, headers });
  if (!response.ok) throw new Error(`${url.pathname}: ${response.status}`);
  return response;
}

/** Stops the download there, because a server may answer a range with the whole file. */
async function firstBytes(response: Response): Promise<Buffer> {
  const chunks: Uint8Array[] = [];
  let length = 0;
  const reader = response.body!.getReader();
  while (length < HEAD_BYTES) {
    const { done, value } = await reader.read();
    if (done) break;
    chunks.push(value);
    length += value.length;
  }
  await reader.cancel();
  return Buffer.concat(chunks);
}

/** The start of a file in a form that can be measured, or null if its end matters too. */
function standIn(head: Buffer): Buffer | null {
  // JPEG keeps its orientation at the start.
  if (head.readUInt16BE(0) === 0xffd8) return head;

  // WebP is only read at its full length, so the missing part is filled with zeros.
  if (head.toString("latin1", 0, 4) === "RIFF" && head.toString("latin1", 8, 12) === "WEBP") {
    // It keeps its orientation at the end, and says in this flag whether it has one.
    const extended = head.toString("latin1", 12, 16) === "VP8X";
    if (extended && head[20] & 0x08) return null;
    const length = head.readUInt32LE(4) + 8;
    return length <= MOST_BYTES ? Buffer.concat([head], Math.max(length, head.length)) : null;
  }
  return null;
}

async function shapeOf(image: Buffer): Promise<Size> {
  const { width, height } = (await sharp(image).metadata()).autoOrient;
  return { width, height };
}
