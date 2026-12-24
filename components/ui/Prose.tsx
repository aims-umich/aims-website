import type { ReactNode } from "react";

/**
 * Long text at a comfortable width: a news article, a biography, a course. Write
 * plain p, h2 to h4, ul, ol and a inside it. `text` takes stored text instead and
 * makes a paragraph at every blank line.
 */
export function Prose({ text, children }: { text?: string | null; children?: ReactNode }) {
  return (
    <div className="ui-prose">
      {text
        ?.split(/\n\s*\n/)
        .filter((paragraph) => paragraph.trim())
        .map((paragraph, i) => <p key={i}>{paragraph}</p>)}
      {children}
    </div>
  );
}

/** A sentence or two set large, with the name of the person who said it. */
export function PullQuote({ by, children }: { by?: string; children: ReactNode }) {
  return (
    <figure className="ui-pull-quote">
      <blockquote>{children}</blockquote>
      {by && <figcaption>{by}</figcaption>}
    </figure>
  );
}

/** A member's own words. `portrait` is an Image with `fill`, in true color. */
export function Testimonial({
  name,
  role,
  portrait,
  children,
}: {
  name: string;
  role?: string;
  portrait?: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="ui-testimonial">
      {portrait && <div>{portrait}</div>}
      <figcaption>
        <span>{name}</span>
        {role && <span>{role}</span>}
      </figcaption>
      <blockquote>{children}</blockquote>
    </figure>
  );
}
