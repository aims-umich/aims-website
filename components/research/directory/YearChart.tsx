"use client";

import Image from "next/image";
import { type CSSProperties, useState } from "react";
import Bone from "@/components/ui/Bone";
import { countOf, type ResearchItem, yearOf } from "./items";

/** Enough columns and rows to hold the place of the real chart. */
const LOADING = { years: 7, most: 9 };

/**
 * The directory as a chart: one cell per item, showing its own figure, stacked by
 * year. A filter sinks the items that match to the foot of their column, so the
 * chart then counts those. A year is a filter; a figure leads to its record.
 */
export default function YearChart({
  items,
  isMatch,
  year,
  onYear,
  onItem,
}: {
  items: ResearchItem[];
  isMatch: (item: ResearchItem) => boolean;
  year: number | null;
  onYear: (year: number) => void;
  onItem: (item: ResearchItem) => void;
}) {
  const [pointed, setPointed] = useState<ResearchItem | null>(null);

  const dated = items.flatMap((item) => yearOf(item) ?? []);
  if (dated.length === 0) return null;
  const first = Math.min(...dated);
  const columns = Array.from({ length: Math.max(...dated) - first + 1 }, (_, i) => {
    // The newest is on top, as in a pile.
    const own = items.filter((item) => yearOf(item) === first + i).reverse();
    const found = own.filter(isMatch);
    return { year: first + i, found, rest: own.filter((item) => !isMatch(item)) };
  });
  const most = Math.max(...columns.map(({ found, rest }) => found.length + rest.length));

  return (
    <figure
      className="directory-chart"
      style={{ "--years": columns.length, "--most": most } as CSSProperties}
    >
      <div className="directory-columns" role="group" aria-label="Filter by year">
        {columns.map((column) => (
          <div
            key={column.year}
            className="directory-column"
            data-dim={(year !== null && year !== column.year) || undefined}
          >
            {/* For the pointer only: the records below hold the same items for everyone. */}
            <div className="directory-stack" aria-hidden onPointerLeave={() => setPointed(null)}>
              {[...column.found, ...column.rest].map((item, place) => (
                <a
                  key={item.id}
                  href={`#${item.id}`}
                  tabIndex={-1}
                  className="directory-cell"
                  data-out={place >= column.found.length || undefined}
                  style={{ "--place": place } as CSSProperties}
                  onPointerEnter={() => setPointed(item)}
                  onClick={(event) => {
                    event.preventDefault();
                    onItem(item);
                  }}
                >
                  {item.image_url && (
                    <Image src={item.image_url} alt="" fill sizes="90px" draggable={false} />
                  )}
                </a>
              ))}
            </div>
            <button
              type="button"
              aria-pressed={year === column.year}
              onClick={() => onYear(column.year)}
            >
              <span>{column.year}</span>
              <span aria-hidden>{column.found.length}</span>
              <span className="sr-only">, {countOf(column.found.length)}</span>
            </button>
          </div>
        ))}
      </div>
      <figcaption className="ui-caption">
        {pointed ? (
          <>
            <strong>{pointed.title}</strong> {pointed.journal}
          </>
        ) : (
          "Each cell is one item in the directory. Press a year to see only that year."
        )}
      </figcaption>
    </figure>
  );
}

export function YearChartLoading() {
  return (
    <div
      className="directory-chart"
      style={{ "--years": LOADING.years, "--most": LOADING.most } as CSSProperties}
      aria-hidden
    >
      <div className="directory-columns">
        {Array.from({ length: LOADING.years }, (_, i) => (
          <div key={i} className="directory-column">
            <div className="directory-stack">
              <Bone />
            </div>
            <span className="directory-column-loading">
              <Bone lines={2} />
            </span>
          </div>
        ))}
      </div>
      <p className="ui-caption" />
    </div>
  );
}
