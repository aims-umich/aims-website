"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { NAV_AFTER, NAV_BEFORE, RESEARCH_MENU, TOOLS } from "./content";

function Chevron() {
  return (
    <svg className="cm-chevron" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
      <path d="M2 3.5 5 6.5 8 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function OutArrow() {
  return (
    <svg className="cm-out" viewBox="0 0 10 10" width="10" height="10" aria-hidden="true">
      <path d="M2.5 7.5 7.5 2.5M3.5 2.5h4v4" fill="none" stroke="currentColor" strokeWidth="1.3" />
    </svg>
  );
}

/** Tool marks on a three by three lattice: a picture resolving, and columns of scores. */
function ToolMark({ id }: { id: "studio" | "dashboard" }) {
  const on = id === "studio" ? [1, 0.25, 0.5, 0.5, 1, 0.25, 1, 1, 1] : [0, 0, 1, 0.5, 0, 1, 0.5, 0.75, 1];
  return (
    <svg viewBox="0 0 15 15" width="15" height="15" aria-hidden="true">
      {on.map((o, i) =>
        o ? (
          <rect key={i} x={(i % 3) * 5.25} y={Math.floor(i / 3) * 5.25} width="4.5" height="4.5" fill="currentColor" opacity={o} />
        ) : null,
      )}
    </svg>
  );
}

function Tools({ long = false }: { long?: boolean }) {
  return (
    <div className="cm-tools" role="group" aria-label="Lab tools">
      {TOOLS.map((t) => (
        <a
          key={t.id}
          href={t.href}
          target="_blank"
          rel="noopener noreferrer"
          title={t.name}
          aria-label={`${t.label}: ${t.name}, opens in a new tab`}
        >
          <ToolMark id={t.id} />
          <span>
            {t.label}
            {long && <small>{t.name}</small>}
          </span>
          <OutArrow />
        </a>
      ))}
    </div>
  );
}

function ResearchMenu() {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  return (
    <div
      ref={root}
      className="cm-menu"
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls="cm-research-menu"
        onClick={() => setOpen((o) => !o)}
      >
        Research
        <Chevron />
      </button>
      <ul id="cm-research-menu" data-open={open || undefined}>
        {RESEARCH_MENU.map((l) => (
          <li key={l.href}>
            <Link href={l.href}>{l.label}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function MobileMenu() {
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (open && !el.open) el.showModal();
    if (!open && el.open) el.close();
    document.documentElement.style.overflow = open ? "hidden" : "";
    return () => {
      document.documentElement.style.overflow = "";
    };
  }, [open]);

  // The menu only exists below the desktop breakpoint; close it if the window grows past it.
  useEffect(() => {
    const wide = window.matchMedia("(min-width: 1100px)");
    const close = () => setOpen(false);
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, []);

  return (
    <div className="cm-mobile">
      <button type="button" className="cm-burger" aria-haspopup="dialog" onClick={() => setOpen(true)}>
        Menu
      </button>
      <dialog ref={dialog} aria-label="Menu" onClose={() => setOpen(false)}>
        <div className="cm-dialog-top">
          <Logo />
          <button type="button" className="cm-burger" onClick={() => setOpen(false)}>
            Close
          </button>
        </div>
        <nav aria-label="Main">
          <ul>
            {NAV_BEFORE.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
            <li>
              <details>
                <summary>
                  Research
                  <Chevron />
                </summary>
                <ul>
                  {RESEARCH_MENU.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href}>{l.label}</Link>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
            {NAV_AFTER.map((l) => (
              <li key={l.href}>
                <Link href={l.href}>{l.label}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <Tools long />
      </dialog>
    </div>
  );
}

export function Logo() {
  return (
    <Link href="/" className="cm-logo" aria-label="AIMS Lab home">
      <Image src="/aims.png" alt="AIMS, Artificial Intelligence and Multiphysics Simulations" width={3232} height={1552} sizes="120px" loading="eager" />
    </Link>
  );
}

export function Header() {
  return (
    <header className="cm-header">
      <div className="cm-wrap">
        <Logo />
        <nav className="cm-nav" aria-label="Main">
          {NAV_BEFORE.map((l) => (
            <Link key={l.href} href={l.href} aria-current={l.href === "/" ? "page" : undefined}>
              {l.label}
            </Link>
          ))}
          <ResearchMenu />
          {NAV_AFTER.map((l) => (
            <Link key={l.href} href={l.href}>
              {l.label}
            </Link>
          ))}
        </nav>
        <Tools />
        <MobileMenu />
      </div>
    </header>
  );
}
