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
export function Fact({ name, children }: { name: string; children: ReactNode }) {
  if (!children) return null;
  return (
    <div>
      <dt>{name}</dt>
      <dd>{children}</dd>
    </div>
  );
}

/** Text that opens in place, such as an abstract. Works without scripts. */
export function More({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="ui-more">
      <summary>
        {label}
        <ChevronDown size={18} strokeWidth={1.75} aria-hidden />
      </summary>
      <div>{children}</div>
    </details>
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

/** A square button that is only an icon. `label` is its name and its tooltip. */
export function IconButton({
  label,
  small = false,
  className = "",
  children,
  ...props
}: Omit<ComponentProps<"button">, "aria-label" | "title"> & { label: string; small?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      className={`ui-icon-button ${className}`}
      data-small={small || undefined}
      aria-label={label}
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
  small = false,
  children,
}: {
  href: string;
  label: string;
  small?: boolean;
  children: ReactNode;
}) {
  const away = /^https?:/.test(href);
  return (
    <a
      href={href}
      className="ui-icon-button"
      data-small={small || undefined}
      aria-label={away ? `${label} (opens in a new tab)` : label}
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
