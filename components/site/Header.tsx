"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Menu, ShieldCheck, X } from "lucide-react";
import { getAdminStatus } from "@/lib/supabase/actions";
import { GroupGlyph } from "./Glyphs";
import LabApps from "./LabApps";
import Logo from "./Logo";
import { isCurrent, navLinks, researchLinks } from "./nav";

function ResearchList({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  return (
    <ul className="site-submenu-list">
      {researchLinks.map((link) => (
        <li key={link.href}>
          <Link
            href={link.href}
            onClick={onNavigate}
            aria-current={pathname === link.href ? "page" : undefined}
          >
            {link.glyph ? (
              <GroupGlyph id={link.glyph} width={20} height={20} />
            ) : (
              <span className="site-submenu-blank" aria-hidden />
            )}
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Header() {
  const pathname = usePathname();
  const [isAdmin, setIsAdmin] = useState(false);
  const [researchOpen, setResearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileResearchOpen, setMobileResearchOpen] = useState(false);
  const researchRef = useRef<HTMLLIElement>(null);
  const researchButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const hovering = useRef(false);

  const closeAll = () => {
    setResearchOpen(false);
    setMobileOpen(false);
  };

  // Close every menu when the page changes, including on back and forward.
  const [shownPath, setShownPath] = useState(pathname);
  if (shownPath !== pathname) {
    setShownPath(pathname);
    closeAll();
  }

  useEffect(() => {
    let live = true;
    getAdminStatus().then((status) => live && setIsAdmin(status));
    return () => {
      live = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (!researchOpen && !mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      if (researchOpen) {
        setResearchOpen(false);
        researchButton.current?.focus();
      }
      if (mobileOpen) {
        setMobileOpen(false);
        menuButton.current?.focus();
      }
    };
    const onPointer = (event: PointerEvent) => {
      if (!researchRef.current?.contains(event.target as Node)) setResearchOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointer);
    };
  }, [researchOpen, mobileOpen]);

  // The mobile panel only exists below the desktop breakpoint.
  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1080px)");
    const close = () => desktop.matches && setMobileOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, []);

  return (
    <header className="site-header" data-menu-open={mobileOpen || undefined}>
      <a href="#content" className="site-skip">
        Skip to content
      </a>
      <div className="site-bar">
        <div className="site-brand">
          <Link href="/" className="site-home" aria-label="AIMS Lab home" onClick={closeAll}>
            <Logo cut="wordmark" alt="" />
          </Link>
          {isAdmin && (
            <span className="site-admin">
              <ShieldCheck size={15} strokeWidth={2} aria-hidden />
              Admin
            </span>
          )}
        </div>

        <nav className="site-nav" aria-label="Main">
          <ul>
            {navLinks.map((link) =>
              link.label === "Research" ? (
                <li
                  key={link.href}
                  ref={researchRef}
                  className="site-has-menu"
                  onPointerEnter={(event) => {
                    if (event.pointerType !== "mouse") return;
                    hovering.current = true;
                    setResearchOpen(true);
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== "mouse") return;
                    hovering.current = false;
                    setResearchOpen(false);
                  }}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setResearchOpen(false);
                  }}
                >
                  <button
                    ref={researchButton}
                    type="button"
                    aria-expanded={researchOpen}
                    aria-controls="site-research-menu"
                    data-current={isCurrent(link.href, pathname) || undefined}
                    // The pointer has already opened it on the way in, so a click must not close it.
                    onClick={(event) =>
                      setResearchOpen((open) => (hovering.current && event.detail > 0) || !open)
                    }
                  >
                    {link.label}
                    <ChevronDown size={15} strokeWidth={2} aria-hidden />
                  </button>
                  <div
                    id="site-research-menu"
                    className="site-submenu"
                    data-open={researchOpen || undefined}
                  >
                    <ResearchList pathname={pathname} onNavigate={closeAll} />
                  </div>
                </li>
              ) : (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isCurrent(link.href, pathname) ? "page" : undefined}
                  >
                    {link.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="site-bar-apps">
          <LabApps />
        </div>

        <button
          ref={menuButton}
          type="button"
          className="site-menu-button"
          aria-expanded={mobileOpen}
          aria-controls="site-mobile-menu"
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? "Close" : "Menu"}
          {mobileOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        </button>
      </div>

      <div id="site-mobile-menu" className="site-mobile" hidden={!mobileOpen}>
        <nav aria-label="Mobile">
          <ul className="site-mobile-links">
            {navLinks.map((link) =>
              link.label === "Research" ? (
                <li key={link.href}>
                  <button
                    type="button"
                    aria-expanded={mobileResearchOpen}
                    aria-controls="site-mobile-research"
                    data-current={isCurrent(link.href, pathname) || undefined}
                    onClick={() => setMobileResearchOpen((open) => !open)}
                  >
                    {link.label}
                    <ChevronDown size={22} strokeWidth={1.75} aria-hidden />
                  </button>
                  <div id="site-mobile-research" hidden={!mobileResearchOpen}>
                    <ResearchList pathname={pathname} onNavigate={closeAll} />
                  </div>
                </li>
              ) : (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isCurrent(link.href, pathname) ? "page" : undefined}
                    onClick={closeAll}
                  >
                    {link.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>
        <div className="site-mobile-foot">
          <LabApps />
          <Logo cut="lockup" alt="" className="site-mobile-logo" />
        </div>
      </div>
    </header>
  );
}
