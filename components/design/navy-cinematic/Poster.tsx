import { getImageProps } from "next/image";
import wide from "./core-wide.webp";
import tall from "./core-tall.webp";

/**
 * A still of the live scene, server-rendered so the hero is complete before any
 * script runs. It stays in place when WebGL is unavailable.
 */
export default function Poster() {
  const common = {
    alt: "Hexagonal reactor core glowing blue under water, ringed by control drums",
    sizes: "100vw",
  };
  const { props: tallProps } = getImageProps({ ...common, src: tall });
  const { props } = getImageProps({ ...common, src: wide, loading: "eager", fetchPriority: "high" });
  return (
    <picture>
      <source
        media="(max-aspect-ratio: 9/10)"
        srcSet={tallProps.srcSet ?? tallProps.src}
        width={tall.width}
        height={tall.height}
      />
      <img {...props} alt={common.alt} />
    </picture>
  );
}
