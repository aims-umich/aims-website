"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { DialogShell } from "@/components/ui/Dialog";
import { IconButton } from "@/components/ui/parts";
import { TextLink } from "@/components/ui/primitives";
import type { Photo } from "./Gallery";

/** One photo, large, with its whole caption. `index` is null while it is closed. */
export default function GalleryViewer({
  photos,
  index,
  onShow,
  onClose,
}: {
  photos: Photo[];
  index: number | null;
  onShow: (index: number) => void;
  onClose: () => void;
}) {
  const photo = index === null ? undefined : photos[index];

  const step = (by: number) => {
    if (index !== null) onShow((index + by + photos.length) % photos.length);
  };

  return (
    <DialogShell
      open={photo !== undefined}
      className="gallery-viewer"
      aria-label="Photo"
      onClose={onClose}
      // Anywhere that is not the photo, the words or a control.
      isOutside={(target) => !target.closest("img, button, .gallery-viewer-words")}
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft") step(-1);
        if (event.key === "ArrowRight") step(1);
      }}
    >
      {photo && index !== null && (
        <>
          <button type="button" className="gallery-viewer-close" onClick={onClose}>
            Close
            <X size={20} strokeWidth={1.75} aria-hidden />
          </button>
          <div className="gallery-viewer-photo">
            <Image
              key={photo.id}
              src={photo.src}
              alt={photo.alt}
              width={photo.width}
              height={photo.height}
              sizes="100vw"
            />
          </div>
          <div className="gallery-viewer-foot">
            <div className="gallery-viewer-words" aria-live="polite">
              {photo.caption && <p>{photo.caption}</p>}
              {photo.url && <TextLink href={photo.url}>Visit link</TextLink>}
            </div>
            {photos.length > 1 && (
              <div className="gallery-viewer-steps">
                <IconButton label="Previous photo" onClick={() => step(-1)}>
                  <ArrowLeft size={22} strokeWidth={1.5} aria-hidden />
                </IconButton>
                <span>
                  {index + 1} of {photos.length}
                </span>
                <IconButton label="Next photo" onClick={() => step(1)}>
                  <ArrowRight size={22} strokeWidth={1.5} aria-hidden />
                </IconButton>
              </div>
            )}
          </div>
        </>
      )}
    </DialogShell>
  );
}
