"use client";

import Image from "next/image";
import { useState } from "react";
import { GroupGlyph } from "@/components/site/Glyphs";
import Bone from "@/components/ui/Bone";
import { GROUP_NAMES, groupOf, type ResearchItem, yearOf } from "./items";

/** As many as the widest layout holds; directory.css shows fewer where there is less room. */
const CELLS = 18;

/**
 * By year first: an older paper that was added today is not the latest work. Two papers
 * that share a figure show it once, under the newer one.
 */
function latest(items: ResearchItem[]) {
  const figures = new Set<string>();
  return items
    .toSorted((a, b) => (yearOf(b) ?? 0) - (yearOf(a) ?? 0))
    .filter(({ image_url }) => {
      if (!image_url) return true;
      if (figures.has(image_url)) return false;
      figures.add(image_url);
      return true;
    })
    .slice(0, CELLS);
}

const factsOf = (item: ResearchItem) => {
  const group = groupOf(item);
  return [group && GROUP_NAMES[group], yearOf(item)].filter(Boolean).join(", ");
};

/**
 * The figures of the latest work, newest first, each leading to its record. The wall has
 * the same cells whatever the directory holds, and the filters of the list leave it alone.
 */
export default function FigureWall({
  items,
  onItem,
}: {
  items: ResearchItem[];
  onItem: (item: ResearchItem) => void;
}) {
  const [pointed, setPointed] = useState<ResearchItem | null>(null);
  const shown = latest(items);

  return (
    <figure className="directory-wall">
      <ul aria-label="Latest work" onPointerLeave={() => setPointed(null)}>
        {shown.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              onPointerEnter={() => setPointed(item)}
              onFocus={() => setPointed(item)}
              onBlur={() => setPointed(null)}
              onClick={(event) => {
                // Another tab or window is the browser's to open.
                if (event.metaKey || event.ctrlKey || event.shiftKey) return;
                event.preventDefault();
                onItem(item);
              }}
            >
              {item.image_url ? (
                <Image src={item.image_url} alt="" fill sizes="340px" draggable={false} />
              ) : (
                <GroupGlyph id={groupOf(item) ?? "software"} width={36} height={36} />
              )}
              <span className="sr-only">{[item.title, factsOf(item)].filter(Boolean).join(", ")}</span>
            </a>
          </li>
        ))}
        {Array.from({ length: CELLS - shown.length }, (_, i) => (
          <li key={i} aria-hidden />
        ))}
      </ul>
      <figcaption className="ui-caption">
        {pointed ? (
          <>
            <strong>{pointed.title}</strong> {factsOf(pointed)}
          </>
        ) : (
          shown.length > 0 && "The latest work in the directory. Press a figure to go to its record."
        )}
      </figcaption>
    </figure>
  );
}

export function FigureWallLoading() {
  return (
    <div className="directory-wall" aria-hidden>
      <ul>
        {Array.from({ length: CELLS }, (_, i) => (
          <li key={i}>
            <Bone />
          </li>
        ))}
      </ul>
      <p className="ui-caption" />
    </div>
  );
}
