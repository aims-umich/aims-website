"use client";

import { type ComponentProps, type TouchEvent, useEffect, useRef } from "react";
import GalleryViewer from "@/components/home/GalleryViewer";

/** How far a finger has to travel sideways to turn to the next photo, in pixels. */
const SWIPE = 48;

/** The home page's viewer, with a swipe to the next photo and that photo ready in advance. */
export default function PhotoViewer(props: ComponentProps<typeof GalleryViewer>) {
  const { photos, index, onShow } = props;
  const from = useRef<{ x: number; y: number } | null>(null);
  const beside = (by: number) =>
    index === null ? undefined : (index + by + photos.length) % photos.length;

  const next = photos[beside(1) ?? -1]?.src;
  const previous = photos[beside(-1) ?? -1]?.src;
  useEffect(() => {
    for (const src of [next, previous]) if (src) new window.Image().src = src;
  }, [next, previous]);

  const start = ({ touches }: TouchEvent) => {
    // Two fingers zoom, and one finger moves a photo that is zoomed in.
    const single = touches.length === 1 && (window.visualViewport?.scale ?? 1) <= 1.01;
    from.current = single ? { x: touches[0].clientX, y: touches[0].clientY } : null;
  };
  const end = ({ changedTouches }: TouchEvent) => {
    if (!from.current) return;
    const touch = changedTouches[0];
    const x = touch.clientX - from.current.x;
    const y = touch.clientY - from.current.y;
    from.current = null;
    if (Math.abs(x) < SWIPE || Math.abs(x) < Math.abs(y) * 1.5) return;
    const to = beside(x < 0 ? 1 : -1);
    if (to !== undefined) onShow(to);
  };

  return (
    <div onTouchStart={start} onTouchEnd={end} onTouchCancel={() => (from.current = null)}>
      <GalleryViewer {...props} />
    </div>
  );
}
