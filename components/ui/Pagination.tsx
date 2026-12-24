"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { IconButton } from "./parts";

/** First, last, and the pages around this one: seven places at most. null is a gap. */
function shown(page: number, total: number): (number | null)[] {
  const run = (from: number, to: number) =>
    Array.from({ length: to - from + 1 }, (_, i) => from + i);
  if (total <= 7) return run(1, total);
  if (page <= 4) return [...run(1, 5), null, total];
  if (page >= total - 3) return [1, null, ...run(total - 4, total)];
  return [1, null, ...run(page - 1, page + 1), null, total];
}

/** Pages of a long list. Shows nothing when there is only one. */
export default function Pagination({
  page,
  total,
  onChange,
}: {
  /** Counted from 1. */
  page: number;
  total: number;
  onChange: (page: number) => void;
}) {
  if (total <= 1) return null;
  return (
    <nav className="ui-pages" aria-label="Pages">
      <IconButton small label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)}>
        <ArrowLeft size={20} strokeWidth={1.75} aria-hidden />
      </IconButton>
      <ol>
        {shown(page, total).map((n, i) => (
          <li key={n ?? `gap-${i}`}>
            {n === null ? (
              <span aria-hidden>...</span>
            ) : (
              <button
                type="button"
                aria-label={`Page ${n}`}
                aria-current={n === page ? "page" : undefined}
                onClick={() => onChange(n)}
              >
                {n}
              </button>
            )}
          </li>
        ))}
      </ol>
      <span className="ui-pages-now" aria-live="polite">
        Page {page} of {total}
      </span>
      <IconButton small label="Next page" disabled={page >= total} onClick={() => onChange(page + 1)}>
        <ArrowRight size={20} strokeWidth={1.75} aria-hidden />
      </IconButton>
    </nav>
  );
}
