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
  /**
   * `<AdminWrapper onEdit={...} label="Edit" />`, without children. The record finds a
   * place for it that covers nobody: at the foot of a picture in a grid, at the top
   * corner of a large one in a row, and after the words where the picture is small.
   */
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

/**
 * One part of a long list, such as a year or a career stage, with its Records as the
 * child. On wide screens its name stays beside them while they scroll past, under the
 * bar of the Directory they are in.
 */
export function RecordGroup({
  name,
  count,
  id,
  layout = "column",
  children,
}: {
  /** An h3, so its records take `level={4}`. Null while it loads. */
  name: string | null;
  /** How many records it has, for example "12 items". */
  count?: string;
  /** An anchor to jump to. The name can then take the focus. */
  id?: string;
  /**
   * `column`: large, in the first column of rows that leave out their `meta`, and with it
   * that column. `beside`: in a name column of its own, for grids and for people.
   * `line`: one line with a button, for a group whose records are not on the page.
   */
  layout?: "column" | "beside" | "line";
  children: ReactNode;
}) {
  const column = layout === "column";
  return (
    <section
      id={id}
      className={column ? "ui-group" : "ui-ledger ui-group"}
      data-layout={layout}
      aria-label={name ?? undefined}
      aria-hidden={name === null || undefined}
    >
      <div className="ui-group-name">
        <div>
          <h3 className={column ? "ui-title" : "ui-subheading"} tabIndex={id ? -1 : undefined}>
            {name ?? <Bone lines={1} />}
          </h3>
          {count && <p className="ui-caption">{count}</p>}
        </div>
      </div>
      {children}
    </section>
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
