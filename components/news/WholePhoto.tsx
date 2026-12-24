"use client";

import Image from "next/image";
import { type CSSProperties, useState } from "react";
import { Frame, Plate } from "@/components/ui/primitives";
import { isArtwork } from "./stories";

/**
 * A picture in its own shape, so nothing is cut off. Its size is not stored, so the
 * box is 3:2, the most common shape, until the picture has loaded.
 */
export default function WholePhoto({
  src,
  alt,
  sizes,
  eager = false,
}: {
  src: string;
  alt: string;
  sizes: string;
  eager?: boolean;
}) {
  const [ratio, setRatio] = useState(3 / 2);
  const Box = isArtwork(src) ? Plate : Frame;
  return (
    <div className="newsroom-whole" style={{ "--ratio": ratio } as CSSProperties}>
      <Box className="newsroom-whole-box">
        <Image
          src={src}
          alt={alt}
          fill
          sizes={sizes}
          loading={eager ? "eager" : undefined}
          fetchPriority={eager ? "high" : undefined}
          onLoad={({ currentTarget: { naturalWidth, naturalHeight } }) => {
            if (naturalHeight) setRatio(naturalWidth / naturalHeight);
          }}
        />
      </Box>
    </div>
  );
}
