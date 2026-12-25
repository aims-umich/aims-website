import type { ComponentProps, ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ChevronDown } from "lucide-react";

/** Keywords, technologies or a category. They state something and cannot be pressed. */
export function Tags({ items, label }: { items: readonly string[]; label?: string }) {
  if (items.length === 0) return null;
  return (
    <ul className="ui-tags" aria-label={label}>
      {items.map((item) => (
        <li key={item} className="ui-tag">
          {item}
        </li>
      ))}
    </ul>
  );
}

/** Label and value rows between hairlines. Holds Fact elements. */
export function Facts({ children }: { children: ReactNode }) {
  return <dl className="ui-facts">{children}</dl>;
}

/** One row of Facts. Left out when there is no value. */
export function Fact({
  name,
  className,
  children,
}: {
  name: string;
  className?: string;
  children: ReactNode;
}) {
  if (!children) return null;
  return (
    <div className={className}>
      <dt>{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/**
 * Text that opens in place, such as an abstract. Works without scripts. `about` finishes
 * the name for screen readers, when several share the same label. `wide` is for the rest
 * of a list instead, which takes all of the width.
 */
export function More({
  label,
  about,
  wide = false,
  children,
}: {
  label: ReactNode;
  about?: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <details className="ui-more" data-wide={wide || undefined}>
      <summary>
        {label}
        {about && <span className="sr-only"> {about}</span>}
        <ChevronDown size={18} strokeWidth={1.75} aria-hidden />
      </summary>
      <div>{children}</div>
    </details>
  );
}

/** The label of a More by itself, for text that opens somewhere else than right under it. */
export function Disclosure({
  label,
  about,
  open,
  panel,
  onToggle,
}: {
  label: string;
  about?: string;
  open: boolean;
  /** The id of what it opens. */
  panel: string;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      className="ui-disclosure"
      aria-expanded={open}
      aria-controls={panel}
      onClick={onToggle}
    >
      {label}
      {about && <span className="sr-only"> {about}</span>}
      <ChevronDown size={18} strokeWidth={1.75} aria-hidden />
    </button>
  );
}

/** The way back to the list a page belongs to. In a PageHead it goes in `back`. */
export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="ui-link" data-back>
      <ArrowLeft size={18} strokeWidth={1.75} aria-hidden />
      <span>{children}</span>
    </Link>
  );
}

type IconLook = {
  /** Its name, and its tooltip. */
  label: string;
  /** Finishes the name for screen readers, for example "of Leo Tunkle". */
  about?: string;
  /** 44px instead of 48px. */
  small?: boolean;
  /** 44px without a border, for a list where a bordered one on every record would shout. */
  quiet?: boolean;
};

/** A square button that is only an icon. */
export function IconButton({
  label,
  about,
  small = false,
  quiet = false,
  className = "",
  children,
  ...props
}: Omit<ComponentProps<"button">, "aria-label" | "title"> & IconLook) {
  return (
    <button
      type="button"
      {...props}
      className={`ui-icon-button ${className}`}
      data-small={small || undefined}
      data-quiet={quiet || undefined}
      aria-label={about ? `${label} ${about}` : label}
      title={label}
    >
      {children}
    </button>
  );
}

/** The same as a link, for example to a mailbox or a profile elsewhere. */
export function IconLink({
  href,
  label,
  about,
  small = false,
  quiet = false,
  children,
}: IconLook & { href: string; children: ReactNode }) {
  const away = /^https?:/.test(href);
  const name = about ? `${label} ${about}` : label;
  return (
    <a
      href={href}
      className="ui-icon-button"
      data-small={small || undefined}
      data-quiet={quiet || undefined}
      aria-label={away ? `${name} (opens in a new tab)` : name}
      title={label}
      {...(away && { target: "_blank", rel: "noopener noreferrer" })}
    >
      {children}
    </a>
  );
}

/** What a list says when it has nothing to show. Offer a way out as `action`. */
export function EmptyState({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <div className="ui-empty">
      <p className="ui-subheading">{title}</p>
      {children && <p className="ui-body">{children}</p>}
      {action}
    </div>
  );
}
