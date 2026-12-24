import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import JumpLink from "./JumpLink";

// Building blocks for the navy pages. Each one is a thin wrapper over a class in
// home.css, so a section can use the class directly when it needs other markup.

type SectionProps = Omit<ComponentProps<"section">, "aria-labelledby"> & {
  /** The id of the section's heading, which names the section. */
  labelledBy: string;
  /** Ground color: the page's navy, or one step darker. */
  ground?: "navy" | "deep";
};

/** A full-width navy band. Everything inside takes the navy text styles. */
export function Section({ labelledBy, ground = "navy", className = "", ...props }: SectionProps) {
  return (
    <section
      {...props}
      aria-labelledby={labelledBy}
      data-ground={ground}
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

type SmartLinkProps = { href: string; className?: string; children: ReactNode };

function SmartLink({ href, children, ...props }: SmartLinkProps) {
  if (isInPage(href))
    return (
      <JumpLink href={href} {...props}>
        {children}
      </JumpLink>
    );
  if (isExternal(href))
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" {...props}>
        {children}
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    );
  return (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}

/** Underlined text link with an arrow. `about` finishes the name for screen readers. */
export function TextLink({
  href,
  about,
  children,
}: {
  href: string;
  about?: string;
  children: ReactNode;
}) {
  const Arrow = isExternal(href) ? ArrowUpRight : ArrowRight;
  return (
    <SmartLink href={href} className="ui-link">
      <span>
        {children}
        {about && <span className="sr-only"> {about}</span>}
      </span>
      <Arrow size={18} strokeWidth={1.75} aria-hidden />
    </SmartLink>
  );
}

/** Maize when `primary`, outlined otherwise. Use one primary per view. */
export function ButtonLink({
  href,
  primary = false,
  children,
}: {
  href: string;
  primary?: boolean;
  children: ReactNode;
}) {
  return (
    <SmartLink href={href} className={`ui-button ${primary ? "ui-button-primary" : ""}`}>
      {children}
    </SmartLink>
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

/** Light ground for artwork drawn for white paper, such as sponsor logos. */
export function Plate({ className = "", children }: { className?: string; children: ReactNode }) {
  return <div className={`ui-plate ${className}`}>{children}</div>;
}
