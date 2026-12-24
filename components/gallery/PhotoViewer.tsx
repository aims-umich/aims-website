"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, X } from "lucide-react";
import { type TouchEvent, useEffect, useRef } from "react";
import { DialogShell } from "@/components/ui/Dialog";
import { IconButton } from "@/components/ui/parts";
import { TextLink } from "@/components/ui/primitives";
import type { Photo } from "./photos";
import "./viewer.css";

/** How far a finger has to travel sideways to turn to the next photo, in pixels. */
const SWIPE = 48;

/**
 * One photo, large, with its whole caption. Buttons, arrow keys and a swipe go to the
 * photos beside it, which are fetched in advance. `index` is null while it is closed.
 */
export default function PhotoViewer({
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
  const beside = (by: number) =>
    index === null ? -1 : (index + by + photos.length) % photos.length;
  const step = (by: number) => {
    if (index !== null) onShow(beside(by));
  };

  const next = photos[beside(1)]?.src;
  const previous = photos[beside(-1)]?.src;
  useEffect(() => {
    for (const src of [next, previous]) if (src) new window.Image().src = src;
  }, [next, previous]);

  const from = useRef<{ x: number; y: number } | null>(null);
  const start = ({ touches }: TouchEvent) => {
    // Two fingers zoom, and one finger moves a photo that is zoomed in.
    const single = touches.length === 1 && (window.visualViewport?.scale ?? 1) <= 1.01;
    from.current = single ? { x: touches[0].clientX, y: touches[0].clientY } : null;
  };
  const end = ({ changedTouches }: TouchEvent) => {
    if (!from.current) return;
    const x = changedTouches[0].clientX - from.current.x;
    const y = changedTouches[0].clientY - from.current.y;
    from.current = null;
    if (Math.abs(x) >= SWIPE && Math.abs(x) >= Math.abs(y) * 1.5) step(x < 0 ? 1 : -1);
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
      onTouchStart={start}
      onTouchEnd={end}
      onTouchCancel={() => {
        from.current = null;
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
