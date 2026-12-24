import Image from "next/image";
import Link from "next/link";
import { FileText } from "lucide-react";
import { GroupGlyph } from "@/components/site/Glyphs";
import { ButtonLink, Plate } from "@/components/ui/primitives";
import { GROUP_NAMES, groupOf, isProject, readingOf, type ResearchItem } from "./items";

// The parts of a research item that its row, its card and its dialog share.

/** The figure, whole on a white plate. Pressing it opens the item with a larger one. */
export function FigureButton({ item, onOpen }: { item: ResearchItem; onOpen: () => void }) {
  return (
    <button
      type="button"
      className="directory-figure"
      aria-label={`Details and larger figure: ${item.title}`}
      onClick={onOpen}
    >
      <Plate>
        {item.image_url ? (
          <Image src={item.image_url} alt="" fill sizes="(min-width: 720px) 33vw, 100vw" />
        ) : (
          <GroupGlyph id={groupOf(item) ?? "software"} width={48} height={48} />
        )}
      </Plate>
    </button>
  );
}

/** The paper or the project's website. */
export function ReadLink({ item, primary }: { item: ResearchItem; primary?: boolean }) {
  const reading = readingOf(item);
  if (!reading) return null;
  return (
    <ButtonLink small={!primary} primary={primary} href={reading.href} about={item.title}>
      <FileText size={17} strokeWidth={1.75} aria-hidden />
      {reading.label}
    </ButtonLink>
  );
}

/** The DOI as a link to the publisher, or as text when it is not one. */
export function Doi({ doi }: { doi: string }) {
  const id = doi
    .trim()
    .replace(/^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)/i, "")
    .match(/^10\.\d{4,9}\/\S+$/)?.[0];
  if (!id) return <span>{doi}</span>;
  return (
    <a href={`https://doi.org/${id}`} target="_blank" rel="noopener noreferrer">
      {id}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}

export function GroupLink({ item }: { item: ResearchItem }) {
  const group = groupOf(item);
  if (!group) return null;
  return (
    <Link href={`/research/${group}`} className="directory-group">
      <GroupGlyph id={group} width={18} height={18} />
      <span>{GROUP_NAMES[group]}</span>
      <span className="sr-only">group</span>
    </Link>
  );
}

/** When a project ran. Publications have a year only. */
export const periodOf = (item: ResearchItem) =>
  isProject(item) && item.start_year ? `${item.start_year} - ${item.end_year || "Present"}` : null;
