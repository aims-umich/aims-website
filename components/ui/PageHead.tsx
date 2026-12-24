import type { ReactNode } from "react";

/**
 * The top of every inner page: its title as the h1, at the same height on every
 * page, then whatever the page has. It needs nothing but a title.
 */
export default function PageHead({
  title,
  id = "page-title",
  long = false,
  admin,
  back,
  intro,
  actions,
  meta,
  visual,
  photo,
  behind,
}: {
  title: ReactNode;
  /** The h1's id. A section without a heading of its own takes it as `labelledBy`. */
  id?: string;
  /** The title is a sentence, such as a news headline, so it is set smaller. */
  long?: boolean;
  /** Under the title: `<AdminWrapper position="header" variant="add" ... />`. */
  admin?: ReactNode;
  /** A BackLink. It sits above the title without moving it. */
  back?: ReactNode;
  /** One or more paragraphs; plain text becomes one. */
  intro?: ReactNode;
  /** ButtonLinks or TextLinks, in a row under the intro. */
  actions?: ReactNode;
  /** Facts, a date line or tags. Under the title on the left, across from the intro. */
  meta?: ReactNode;
  /** A Frame or Plate in the right half. */
  visual?: ReactNode;
  /**
   * A photo in the right half that runs to the edges of the head and of the window (an
   * Image with `fill`, in true color); below the words on phones. Instead of `visual`.
   */
  photo?: ReactNode;
  /** A wide picture behind the words (an Image with `fill`); below them on phones. */
  behind?: ReactNode;
}) {
  const words = Boolean(intro || actions);
  return (
    <header
      className="ui-page-head"
      data-visual={visual || photo ? true : undefined}
      data-behind={behind ? true : undefined}
    >
      <div className="ui-wrap">
        {back && <div className="ui-page-head-back">{back}</div>}
        <div className="ui-page-head-title">
          <h1 id={id} className="ui-display" data-long={long || undefined}>
            {title}
          </h1>
          {admin}
        </div>
        {(words || meta) && (
          <div className="ui-page-head-words">
            <div hidden={!words}>
              {typeof intro === "string" ? <p className="ui-lead">{intro}</p> : intro}
              {actions && <div className="ui-actions">{actions}</div>}
            </div>
            {meta && <div>{meta}</div>}
          </div>
        )}
        {visual && <div className="ui-page-head-visual">{visual}</div>}
        {photo && (
          <div className="ui-page-head-photo">
            <div>{photo}</div>
          </div>
        )}
      </div>
      {behind && <div className="ui-page-head-behind">{behind}</div>}
    </header>
  );
}
