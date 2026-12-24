import Image from "next/image";
import { Maximize2 } from "lucide-react";
import type { ComponentProps, Ref } from "react";
import type { Photo } from "./photos";
import "./viewer.css";

/** A photo on a wall, whole. Pressing it opens the PhotoViewer. */
export default function PhotoButton({
  photo,
  onOpen,
  ref,
  ...image
}: {
  photo: Photo;
  onOpen: () => void;
  ref?: Ref<HTMLButtonElement>;
} & Pick<ComponentProps<typeof Image>, "loading" | "onLoad">) {
  return (
    <button
      ref={ref}
      type="button"
      className="gallery-open"
      aria-haspopup="dialog"
      onClick={onOpen}
    >
      <Image
        {...image}
        src={photo.src}
        alt={photo.alt}
        width={photo.width}
        height={photo.height}
        sizes="(min-width: 620px) 50vw, 100vw"
      />
      <span className="gallery-open-mark" aria-hidden>
        <Maximize2 size={17} strokeWidth={1.75} />
      </span>
    </button>
  );
}
