"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { TextLink } from "./ui";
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
  const dialog = useRef<HTMLDialogElement>(null);
  const photo = index === null ? undefined : photos[index];
  const open = photo !== undefined;

  useEffect(() => {
    if (open) dialog.current?.showModal();
    else dialog.current?.close();
  }, [open]);

  const step = (by: number) => {
    if (index !== null) onShow((index + by + photos.length) % photos.length);
  };

  return (
    <dialog
      ref={dialog}
      className="gallery-viewer"
      aria-label="Photo"
      onClose={onClose}
      onClick={(event) => {
        // Anywhere that is not the photo, the words or a control.
        if (!(event.target as Element).closest("img, button, .gallery-viewer-words")) onClose();
      }}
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
                <button type="button" aria-label="Previous photo" onClick={() => step(-1)}>
                  <ArrowLeft size={22} strokeWidth={1.5} aria-hidden />
                </button>
                <span>
                  {index + 1} of {photos.length}
                </span>
                <button type="button" aria-label="Next photo" onClick={() => step(1)}>
                  <ArrowRight size={22} strokeWidth={1.5} aria-hidden />
                </button>
              </div>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
