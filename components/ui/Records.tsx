import { Children, type ReactNode } from "react";
import Bone from "./Bone";
import { SmartLink } from "./primitives";

export type RecordsView = "rows" | "grid";
/** The box the pictures share: 16:9 for figures, 3:2 for photos, square for people. */
export type RecordsShape = "figure" | "photo" | "portrait";

/** A list of Records, as hairline rows or as a grid. The same children work in both. */
export function Records({
  view = "rows",
  shape,
  label,
  children,
}: {
  view?: RecordsView;
  shape: RecordsShape;
  /** Names the list for screen readers when no heading above it does. */
  label?: string;
  children: ReactNode;
}) {
  return (
    <ul className="ui-records" data-view={view} data-shape={shape} aria-label={label}>
      {children}
    </ul>
  );
}

/**
 * One publication, dataset, story or person. Every part but the title is optional.
 * With `href` the title is a link that covers the whole record; links and buttons
 * in the text and the actions still work.
 */
export function Record({
  title,
  href,
  level = 3,
  media,
  meta,
  actions,
  admin,
  children,
}: {
  title: ReactNode;
  href?: string;
  /** The title's heading level: one below the heading above the list. */
  level?: 2 | 3 | 4;
  /** A Frame (photos, people) or a Plate (figures, logos) around an Image with `fill`. */
  media?: ReactNode;
  /** Short facts, the most useful first: `[year, group]`, or `role` for a person. */
  meta?: ReactNode;
  /** Small ButtonLinks, or a TextLink. */
  actions?: ReactNode;
  /** `<AdminWrapper onEdit={...} label="Edit" />`, without children. */
  admin?: ReactNode;
  /** Authors, a description, Tags, a More with the abstract. */
  children?: ReactNode;
}) {
  const Heading = `h${level}` as const;
  const facts = Children.toArray(meta);
  return (
    <li className="ui-record" data-bare={media ? undefined : true}>
      {media && <div className="ui-record-media">{media}</div>}
      {facts.length > 0 && (
        <div className="ui-record-meta">
          {facts.map((fact, i) => (
            <span key={i}>{fact}</span>
          ))}
        </div>
      )}
      <Heading className="ui-row-title ui-record-title">
        {href ? <SmartLink href={href}>{title}</SmartLink> : title}
      </Heading>
      {children && <div className="ui-record-text">{children}</div>}
      {actions && <div className="ui-record-actions">{actions}</div>}
      {admin}
    </li>
  );
}

/** Holds the place of `count` records while they load, inside the same Records. */
export function RecordBones({ count, media = true }: { count: number; media?: boolean }) {
  return Array.from({ length: count }, (_, i) => (
    <li key={i} className="ui-record" data-bare={media ? undefined : true} aria-hidden>
      {media && (
        <div className="ui-record-media">
          <div>
            <Bone />
          </div>
        </div>
      )}
      <div className="ui-record-meta">
        <Bone lines={1} className="ui-bone-short" />
      </div>
      <div className="ui-row-title ui-record-title">
        <Bone lines={2} />
      </div>
      <div className="ui-record-text">
        <Bone lines={2} />
      </div>
    </li>
  ));
}
