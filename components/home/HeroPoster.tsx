import { getImageProps } from "next/image";
import wide from "./core-wide.webp";
import tall from "./core-tall.webp";

/**
 * A still of the live scene, server-rendered so the hero is complete before any
 * script runs. It stays in place when WebGL is unavailable.
 */
export default function HeroPoster() {
  const common = {
    alt: "Cross-section of a hexagonal microreactor core, its fuel colored by relative power, ringed by control drums set in a round reflector",
    sizes: "100vw",
  };
  const { props: tallProps } = getImageProps({ ...common, src: tall });
  const { props } = getImageProps({ ...common, src: wide, loading: "eager", fetchPriority: "high" });
  return (
    <picture>
      <source
        media="(max-aspect-ratio: 95/100)"
        srcSet={tallProps.srcSet ?? tallProps.src}
        width={tall.width}
        height={tall.height}
      />
      <img {...props} alt={common.alt} />
    </picture>
  );
}
