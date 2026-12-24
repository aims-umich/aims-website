import Image from "next/image";
import { Frame, Plate } from "@/components/ui/primitives";

/** Photographs, which fill their box. Everything else is a logo or a figure, shown whole. */
const PHOTOS = new Set(["dataset-1", "pymaise-1", "pymaise-6"]);
/** Drawn on a dark ground of its own, which its box continues. */
const ON_DARK = new Set(["opennlp"]);

/** The picture of one resource, on the ground it was made for. */
export default function Art({
  id,
  src,
  alt,
  sizes,
}: {
  id: string;
  src: string;
  alt: string;
  sizes: string;
}) {
  const image = <Image src={src} alt={alt} fill sizes={sizes} />;
  if (PHOTOS.has(id)) return <Frame className="software-art">{image}</Frame>;
  if (ON_DARK.has(id)) return <div className="software-art software-art-dark">{image}</div>;
  return <Plate className="software-art">{image}</Plate>;
}
