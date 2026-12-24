import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import BackToTop from "@/components/site/BackToTop";
import JumpLink from "./JumpLink";

// Building blocks for every page. Each one is a thin wrapper over a class in
// ui.css, so a page can use the class directly when it needs other markup.

/** The <main> of every page: ground, text color, font, focus ring, header offset, way up. */
export function Page({ className = "", children, ...props }: ComponentProps<"main">) {
  return (
    <main {...props} className={`ui-page ${className}`}>
      {children}
      <BackToTop />
    </main>
  );
}

type SectionProps = Omit<ComponentProps<"section">, "aria-labelledby"> & {
  /** The id of the section's heading, which names the section. */
  labelledBy: string;
  /** Ground color: the page's navy, or one step darker. */
  ground?: "navy" | "deep";
  /** The standard space above and below. Leave it off when the section sets its own. */
  pad?: boolean;
};

/** A full-width navy band. Everything inside takes the navy text styles. */
export function Section({
  labelledBy,
  ground = "navy",
  pad = false,
  className = "",
  ...props
}: SectionProps) {
  return (
    <section
      {...props}
      aria-labelledby={labelledBy}
      data-ground={ground}
      data-pad={pad || undefined}
      className={`ui-section ${className}`}
    />
  );
}

/**
 * A section's heading beside its intro, which starts at the middle of the page;
 * one column on small screens. Give the h2 the `ui-heading` class. Content below
 * that should share the start takes `ui-halves` itself.
 */
export function SectionHead({
  heading,
  className = "",
  children,
}: {
  heading: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`ui-wrap ui-halves ui-head ${className}`}>
      <div>{heading}</div>
      <div>{children}</div>
    </div>
  );
}

/**
 * Narrow name column beside a wide content column; one column on small screens.
 * An h2 in the name column takes the `ui-title` class.
 */
export function Ledger({ name, children }: { name: ReactNode; children: ReactNode }) {
  return (
    <div className="ui-wrap ui-ledger ui-head">
      <div>{name}</div>
      <div>{children}</div>
    </div>
  );
}

const isExternal = (href: string) => /^https?:/.test(href);
const isInPage = (href: string): href is `#${string}` => href.startsWith("#");

type SmartLinkProps = {
  href: string;
  /** For a file on this site, which is not a page: the router must leave it alone. */
  file?: boolean;
  className?: string;
  children: ReactNode;
  "data-small"?: boolean;
};

/** Picks the right kind of link: in this page, on this site, or in a new tab. */
export function SmartLink({ href, file = false, children, ...props }: SmartLinkProps) {
  if (isInPage(href))
    return (
      <JumpLink href={href} {...props}>
        {children}
      </JumpLink>
    );
  if (file || isExternal(href))
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    );
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}

/**
 * Underlined text link with an arrow. `about` finishes the name for screen readers.
 * `file` opens a file of this site, such as a full-size figure, in a new tab.
 */
export function TextLink({
  href,
  about,
  file = false,
  small = false,
  children,
}: {
  href: string;
  about?: string;
  file?: boolean;
  /** 15px, for a link that belongs to a picture or a record. */
  small?: boolean;
  children: ReactNode;
}) {
  const Arrow = file || isExternal(href) ? ArrowUpRight : ArrowRight;
  return (
    <SmartLink href={href} file={file} className="ui-link" data-small={small || undefined}>
      <span>
        {children}
        {about && <span className="sr-only"> {about}</span>}
      </span>
      <Arrow size={18} strokeWidth={1.75} aria-hidden />
    </SmartLink>
  );
}

/** Looks like a TextLink without its arrow, for something that happens on this page. */
export function TextButton({
  small = false,
  children,
  ...props
}: { small?: boolean } & Omit<ComponentProps<"button">, "className">) {
  return (
    <button type="button" {...props} className="ui-link" data-small={small || undefined}>
      <span>{children}</span>
    </button>
  );
}

/**
 * A quiet link that an icon or a group's glyph begins, for a row that already has its
 * buttons. It takes the type of the text it stands in.
 */
export function GlyphLink({
  href,
  icon,
  about,
  children,
}: {
  href: string;
  icon: ReactNode;
  about?: string;
  children: ReactNode;
}) {
  return (
    <SmartLink href={href} className="ui-glyph-link">
      {icon}
      <span>{children}</span>
      {about && <span className="sr-only"> {about}</span>}
    </SmartLink>
  );
}

type ButtonLook = {
  /** Maize. Use one per view. */
  primary?: boolean;
  /** 44px tall, for a row of links on one record. */
  small?: boolean;
};

const buttonClass = (primary: boolean, extra = "") =>
  `ui-button ${primary ? "ui-button-primary" : ""} ${extra}`;

/**
 * A link that looks like a button: maize when `primary`, outlined otherwise.
 * Put an icon before the words as a child, 18px. `about` finishes the name for
 * screen readers when several links share the same words.
 */
export function ButtonLink({
  href,
  primary = false,
  small = false,
  about,
  children,
}: ButtonLook & { href: string; about?: string; children: ReactNode }) {
  return (
    <SmartLink href={href} className={buttonClass(primary)} data-small={small || undefined}>
      {children}
      {about && <span className="sr-only"> {about}</span>}
    </SmartLink>
  );
}

/** The same for something that happens on this page. `busy` blocks it while it works. */
export function Button({
  primary = false,
  small = false,
  danger = false,
  busy = false,
  disabled = false,
  className = "",
  ...props
}: ButtonLook & { danger?: boolean; busy?: boolean } & ComponentProps<"button">) {
  return (
    <button
      type="button"
      {...props}
      className={buttonClass(primary, `${danger ? "ui-button-danger" : ""} ${className}`)}
      data-small={small || undefined}
      aria-busy={busy || undefined}
      disabled={disabled || busy}
    />
  );
}

/**
 * Hairline frame around a picture (give it an aspect ratio, and an Image with
 * `fill`). `tint` cools stock art until it is hovered or focused; "light" is for
 * diagrams on white. Never tint people, logos, or figures whose colors are data.
 */
export function Frame({
  tint = false,
  className = "",
  children,
}: {
  tint?: boolean | "light";
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`ui-frame ${className}`} data-tint={tint === true ? "full" : tint || undefined}>
      {children}
    </div>
  );
}

/**
 * White sheet for a scientific figure or a logo, shown whole and untinted. Give it
 * an aspect ratio and an Image with `fill`. Art made on a dark ground takes Frame.
 */
export function Plate({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`ui-plate ${className}`}>{children}</div>;
}
