// Makes a chosen photo small enough to send. The host refuses a request over 4.5 MB before
// the site sees it, and a phone's photo is often larger.
import { MAX_UPLOAD_BYTES, MAX_UPLOAD_PIXELS } from "../supabase/rules.ts";

type Size = { width: number; height: number };

/** The server keeps no more than this either. */
export const LONGEST_SIDE = 2560;

/** The size of a picture whose longest side is at most `most`. It never grows. */
export function fitWithin({ width, height }: Size, most = LONGEST_SIDE): Size {
  const scale = Math.min(1, most / Math.max(width, height));
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  };
}

/** What the server reads. Anything else a browser can show is sent as a JPEG. */
const SENDABLE = ["image/jpeg", "image/png", "image/webp"];

/** True when the file can go as it is, which keeps all of its quality. */
export const canSendAsIs = (type: string, bytes: number, { width, height }: Size) =>
  SENDABLE.includes(type) && bytes <= MAX_UPLOAD_BYTES && width * height <= MAX_UPLOAD_PIXELS;

const QUALITIES = [0.92, 0.85, 0.75, 0.6];

/** Thrown with a message for the person who chose the file. */
export class PictureError extends Error {}

/** The file, or a smaller JPEG of it that the server accepts. For the browser only. */
export async function toUpload(file: File): Promise<Blob> {
  // Turned the way the camera was held.
  const picture = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new PictureError(
      "This file cannot be read as a picture here. Choose a JPEG, PNG or WebP file.",
    );
  });
  try {
    if (canSendAsIs(file.type, file.size, picture)) return file;

    const { width, height } = fitWithin(picture);
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (context) {
      // A JPEG has no transparency, and what was see-through would turn black.
      context.fillStyle = "#fff";
      context.fillRect(0, 0, width, height);
      context.imageSmoothingQuality = "high";
      context.drawImage(picture, 0, 0, width, height);
      for (const quality of QUALITIES) {
        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, "image/jpeg", quality),
        );
        if (blob && blob.size <= MAX_UPLOAD_BYTES) return blob;
      }
    }
    throw new PictureError("This picture could not be made small enough. Choose a smaller one.");
  } finally {
    picture.close();
  }
}
