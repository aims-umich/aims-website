import Image from "next/image";
import { Frame, Plate } from "@/components/ui/primitives";
import { isArtwork, type Story } from "./stories";

/** A story's picture for a 16:9 box beside its title, which already names it. */
export default function StoryPicture({
  story,
  sizes,
  eager = false,
  onDone,
}: {
  story: Story;
  sizes: string;
  /** For the picture at the top of the page. */
  eager?: boolean;
  /** Once it has loaded, or failed to. */
  onDone?: () => void;
}) {
  if (!story.image_url) return null;
  const picture = (
    <Image
      src={story.image_url}
      alt=""
      fill
      sizes={sizes}
      loading={eager ? "eager" : undefined}
      fetchPriority={eager ? "high" : undefined}
      onLoad={onDone}
      onError={onDone}
    />
  );
  return isArtwork(story.image_url) ? (
    <Plate className="newsroom-artwork">{picture}</Plate>
  ) : (
    <Frame className="newsroom-photo">{picture}</Frame>
  );
}

/** The date, the category, and either the author or whether the story is featured. */
export function Dateline({ story, byline = false }: { story: Story; byline?: boolean }) {
  return (
    <p className="newsroom-dateline">
      <span>{story.date}</span>
      {story.category && <span>{story.category}</span>}
      {byline
        ? story.author && <span>By {story.author}</span>
        : story.featured && <span>Featured</span>}
    </p>
  );
}
