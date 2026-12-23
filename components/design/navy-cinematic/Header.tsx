"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { labApps, navLinks, researchLinks } from "./content";
import { AppGlyph, GroupGlyph } from "./Glyphs";

function ResearchList({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <ul className="nc-submenu-list">
      {researchLinks.map((link) => (
        <li key={link.href}>
          <Link href={link.href} onClick={onNavigate}>
            {link.glyph ? (
              <GroupGlyph id={link.glyph} width={20} height={20} />
            ) : (
              <span className="nc-submenu-blank" aria-hidden />
            )}
            {link.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function LabApps() {
  return (
    <ul className="nc-apps" aria-label="Lab apps">
      {labApps.map((app) => (
        <li key={app.id}>
          <a href={app.href} target="_blank" rel="noopener noreferrer">
            <AppGlyph id={app.id} width={22} height={22} />
            <span className="nc-app-text">
              <span className="nc-app-name">{app.label}</span>
              <span className="nc-app-detail">{app.detail}</span>
            </span>
            <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden className="nc-app-out" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function Header() {
  const [researchOpen, setResearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileResearchOpen, setMobileResearchOpen] = useState(false);
  const researchRef = useRef<HTMLLIElement>(null);
  const researchButton = useRef<HTMLButtonElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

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
    <header className="nc-header" data-menu-open={mobileOpen || undefined}>
      <a href="#nc-main" className="nc-skip">
        Skip to content
      </a>
      <div className="nc-bar">
        <Link href="/" className="nc-wordmark" aria-label="AIMS Lab home">
          AIMS
        </Link>

        <nav className="nc-nav" aria-label="Main">
          <ul>
            {navLinks.map((link) =>
              link.label === "Research" ? (
                <li
                  key={link.href}
                  ref={researchRef}
                  className="nc-has-menu"
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) setResearchOpen(false);
                  }}
                >
                  <button
                    ref={researchButton}
                    type="button"
                    aria-expanded={researchOpen}
                    aria-controls="nc-research-menu"
                    onClick={() => setResearchOpen((open) => !open)}
                  >
                    {link.label}
                    <ChevronDown size={15} strokeWidth={2} aria-hidden />
                  </button>
                  <div id="nc-research-menu" className="nc-submenu" data-open={researchOpen || undefined}>
                    <ResearchList onNavigate={() => setResearchOpen(false)} />
                  </div>
                </li>
              ) : (
                <li key={link.href}>
                  <Link href={link.href} aria-current={link.href === "/" ? "page" : undefined}>
                    {link.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="nc-bar-apps">
          <LabApps />
        </div>

        <button
          ref={menuButton}
          type="button"
          className="nc-menu-button"
          aria-expanded={mobileOpen}
          aria-controls="nc-mobile-menu"
          onClick={() => setMobileOpen((open) => !open)}
        >
          {mobileOpen ? "Close" : "Menu"}
          {mobileOpen ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
        </button>
      </div>

      <div id="nc-mobile-menu" className="nc-mobile" hidden={!mobileOpen}>
        <nav aria-label="Mobile">
          <ul className="nc-mobile-links">
            {navLinks.map((link) =>
              link.label === "Research" ? (
                <li key={link.href}>
                  <button
                    type="button"
                    aria-expanded={mobileResearchOpen}
                    aria-controls="nc-mobile-research"
                    onClick={() => setMobileResearchOpen((open) => !open)}
                  >
                    {link.label}
                    <ChevronDown size={22} strokeWidth={1.75} aria-hidden />
                  </button>
                  <div id="nc-mobile-research" hidden={!mobileResearchOpen}>
                    <ResearchList onNavigate={() => setMobileOpen(false)} />
                  </div>
                </li>
              ) : (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={link.href === "/" ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>
        <LabApps />
      </div>
    </header>
  );
}
