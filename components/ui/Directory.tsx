"use client";

import { LayoutGrid, Rows3 } from "lucide-react";
import { type ReactNode, useEffect, useRef } from "react";
import { ViewSwitch } from "./Choices";
import type { RecordsView } from "./Records";

const VIEWS = [
  { value: "grid", label: "Grid view", icon: <LayoutGrid size={19} strokeWidth={1.75} aria-hidden /> },
  { value: "rows", label: "List view", icon: <Rows3 size={19} strokeWidth={1.75} aria-hidden /> },
] as const;

/** Grid or list, for a Directory's `view`. The values are those Records takes. */
export function RecordsViewSwitch({
  value,
  onChange,
}: {
  value: RecordsView;
  onChange: (view: RecordsView) => void;
}) {
  return <ViewSwitch label="View" options={VIEWS} value={value} onChange={onChange} iconsOnly />;
}

/**
 * A searchable list: the toolbar, the count, and the results as children. Put it
 * straight inside a Section without `pad`; it brings its own gutter and space.
 * The toolbar stays under the header for as long as the results are on screen, and
 * `--under-bar` tells whatever sticks among the results where it ends.
 */
export default function Directory({
  search,
  filters,
  view,
  count,
  sticky = true,
  children,
}: {
  /** A SearchField with `hideLabel`. */
  search?: ReactNode;
  /** One or two Choices. */
  filters?: ReactNode;
  /** A RecordsViewSwitch. */
  view?: ReactNode;
  /** For example "Showing 38 items". Read out when it changes. */
  count?: ReactNode;
  sticky?: boolean;
  children: ReactNode;
}) {
  const root = useRef<HTMLDivElement>(null);
  const start = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);

  // The filters take as many lines as they need, so only the page knows the height.
  useEffect(() => {
    if (!bar.current) return;
    const watch = new ResizeObserver(([entry]) =>
      root.current?.style.setProperty("--bar-height", `${entry.borderBoxSize[0].blockSize}px`),
    );
    watch.observe(bar.current);
    return () => watch.disconnect();
  }, []);

  // Different results are read from their beginning, not from the middle, where
  // the visitor happened to be in the old ones.
  const backToStart = () =>
    requestAnimationFrame(() => {
      const mark = start.current;
      if (!mark) return;
      const stop = parseFloat(getComputedStyle(mark).scrollMarginTop);
      if (mark.getBoundingClientRect().top < stop - 1) mark.scrollIntoView({ behavior: "instant" });
    });

  return (
    <div ref={root} className="ui-directory">
      <div ref={start} className="ui-directory-start" />
      <div
        ref={bar}
        className="ui-wrap ui-directory-bar"
        role="search"
        data-sticky={sticky || undefined}
        onChange={backToStart}
      >
        {search && <div className="ui-directory-search">{search}</div>}
        {filters && <div className="ui-directory-filters">{filters}</div>}
        {view && <div className="ui-directory-view">{view}</div>}
      </div>
      <div className="ui-wrap">
        <p className="ui-directory-count" role="status">
          {count}
        </p>
        {children}
      </div>
    </div>
  );
}
