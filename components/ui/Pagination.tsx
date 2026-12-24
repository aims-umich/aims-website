"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { ViewSwitch } from "./Choices";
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

type Props = {
  /** Counted from 1. */
  page: number;
  total: number;
  onChange: (page: number) => void;
};

/** Pages of a long list. Shows nothing when there is only one. */
export default function Pagination(props: Props) {
  if (props.total <= 1) return null;
  return (
    <div className="ui-pages">
      <Pages {...props} />
    </div>
  );
}

/**
 * The same with the range that is shown and a choice of how many make a page. The choice
 * stays while a page holds everything, because a smaller one would divide it again; with
 * no more items than the smallest choice there is nothing to divide, and nothing is shown.
 */
export function PaginationWithSize<T extends number>({
  count,
  sizes,
  size,
  onSize,
  ...pages
}: Omit<Props, "total"> & {
  /** All items, on every page together. */
  count: number;
  /** Smallest first. Multiples of the grid's columns keep the last row of a page full. */
  sizes: readonly T[];
  size: T;
  onSize: (size: T) => void;
}) {
  if (count <= sizes[0]) return null;
  const total = Math.ceil(count / size);
  return (
    <div className="ui-pages">
      {total > 1 && <Pages {...pages} total={total} />}
      <div className="ui-pages-size">
        <span className="ui-pages-range">{rangeOf(pages.page, size, count)}</span>
        <span aria-hidden>Per page</span>
        <ViewSwitch
          label="Items per page"
          options={sizes.map((n) => ({ value: `${n}`, label: `${n}` }))}
          value={`${size}`}
          onChange={(value) => onSize(Number(value) as T)}
        />
      </div>
    </div>
  );
}

/** "13-24 of 38" */
export const rangeOf = (page: number, size: number, count: number) =>
  `${(page - 1) * size + 1}-${Math.min(page * size, count)} of ${count}`;

function Pages({ page, total, onChange }: Props) {
  return (
    <nav aria-label="Pages">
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
