"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"
import Link from "next/link"
import { ArrowUpRight, ChartNoAxesColumn, ChevronDown, ImagePlus, Menu, X } from "lucide-react"
import GroupGlyph from "./GroupGlyph"
import type { GroupId } from "./groups"

const research: { label: string; href: string; glyph?: GroupId }[] = [
  { label: "Directory", href: "/research" },
  { label: "Reactors", href: "/research/reactors", glyph: "reactors" },
  { label: "Controls", href: "/research/controls", glyph: "controls" },
  { label: "Computing", href: "/research/computing", glyph: "computing" },
  { label: "Software & Datasets", href: "/research/software-datasets", glyph: "software" },
]

const before = [
  { label: "Home", href: "/" },
  { label: "Culture", href: "/culture" },
  { label: "News", href: "/news" },
]
const after = [
  { label: "Members", href: "/members" },
  { label: "Teaching", href: "/teaching" },
  { label: "Gallery", href: "/gallery" },
]

const tools = [
  { label: "Studio", href: "https://studio.aims-umich.com", Icon: ImagePlus, caption: "Nuclear image generator" },
  { label: "Dashboard", href: "https://dashboard.aims-umich.com", Icon: ChartNoAxesColumn, caption: "Nuclear sentiment analysis" },
]

const icon = { size: 18, strokeWidth: 1.75, "aria-hidden": true } as const

function ResearchLinks() {
  return (
    <ul>
      {research.map(({ label, href, glyph }) => (
        <li key={href}>
          <Link href={href}>
            <span className="ap-menu-glyph">{glyph && <GroupGlyph id={glyph} />}</span>
            {label}
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function Header() {
  const [researchOpen, setResearchOpen] = useState(false)
  const [sheetOpen, setSheetOpen] = useState(false)
  const [sheetResearchOpen, setSheetResearchOpen] = useState(false)
  const researchButton = useRef<HTMLButtonElement>(null)
  const sheetButton = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!sheetOpen) return
    const wide = window.matchMedia("(min-width: 1024px)")
    const close = () => setSheetOpen(false)
    document.documentElement.style.overflow = "hidden"
    wide.addEventListener("change", close)
    return () => {
      document.documentElement.style.overflow = ""
      wide.removeEventListener("change", close)
    }
  }, [sheetOpen])

  return (
    <header
      className="ap-header"
      onKeyDown={(e) => {
        if (e.key !== "Escape") return
        if (researchOpen) { setResearchOpen(false); researchButton.current?.focus() }
        if (sheetOpen) { setSheetOpen(false); sheetButton.current?.focus() }
      }}
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setSheetOpen(false)
      }}
    >
      <Link href="/" className="ap-logo" aria-label="AIMS Lab home">
        <Image src="/aims.png" alt="" width={3232} height={1552} sizes="180px" priority />
      </Link>

      <nav className="ap-nav" aria-label="Main">
        {before.map((item) => (
          <Link key={item.href} href={item.href} className="ap-tab" aria-current={item.href === "/" ? "page" : undefined}>
            {item.label}
          </Link>
        ))}
        <div
          className="ap-tab-group"
          onPointerEnter={(e) => { if (e.pointerType === "mouse") setResearchOpen(true) }}
          onPointerLeave={(e) => { if (e.pointerType === "mouse") setResearchOpen(false) }}
          onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setResearchOpen(false) }}
        >
          <button
            ref={researchButton}
            type="button"
            className="ap-tab"
            aria-expanded={researchOpen}
            aria-controls="ap-research-menu"
            /* A mouse has already opened the menu by hovering, so only keys and touch toggle it. */
            onClick={(e) => {
              const mouse = (e.nativeEvent as PointerEvent).pointerType === "mouse"
              setResearchOpen(mouse ? true : !researchOpen)
            }}
          >
            Research
            <ChevronDown {...icon} size={16} className="ap-chevron" />
          </button>
          <div id="ap-research-menu" className="ap-menu" data-open={researchOpen}>
            <ResearchLinks />
          </div>
        </div>
        {after.map((item) => (
          <Link key={item.href} href={item.href} className="ap-tab">{item.label}</Link>
        ))}
      </nav>

      <nav className="ap-tools" aria-label="Lab tools">
        {tools.map(({ label, href, Icon }) => (
          <a key={href} href={href} target="_blank" rel="noopener noreferrer" className="ap-tool">
            <Icon {...icon} className="ap-tool-icon" />
            <span>{label}</span>
            <ArrowUpRight {...icon} size={16} className="ap-out" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        ))}
      </nav>

      <button
        ref={sheetButton}
        type="button"
        className="ap-sheet-button"
        aria-expanded={sheetOpen}
        aria-controls="ap-sheet"
        aria-label={sheetOpen ? "Close menu" : "Open menu"}
        onClick={() => setSheetOpen(!sheetOpen)}
      >
        {sheetOpen ? <X {...icon} size={26} /> : <Menu {...icon} size={26} />}
      </button>

      <div id="ap-sheet" className="ap-sheet" data-open={sheetOpen}>
        <nav aria-label="Main, mobile">
          {before.map((item) => (
            <Link key={item.href} href={item.href} className="ap-row" aria-current={item.href === "/" ? "page" : undefined}>
              {item.label}
            </Link>
          ))}
          <button
            type="button"
            className="ap-row"
            aria-expanded={sheetResearchOpen}
            aria-controls="ap-sheet-research"
            onClick={() => setSheetResearchOpen(!sheetResearchOpen)}
          >
            Research
            <ChevronDown {...icon} size={22} className="ap-chevron" />
          </button>
          <div id="ap-sheet-research" className="ap-sheet-research" hidden={!sheetResearchOpen}>
            <ResearchLinks />
          </div>
          {after.map((item) => (
            <Link key={item.href} href={item.href} className="ap-row">{item.label}</Link>
          ))}
        </nav>
        <nav className="ap-sheet-tools" aria-label="Lab tools, mobile">
          {tools.map(({ label, href, Icon, caption }) => (
            <a key={href} href={href} target="_blank" rel="noopener noreferrer">
              <span className="ap-sheet-tool-top">
                <Icon {...icon} size={24} />
                <ArrowUpRight {...icon} size={20} />
              </span>
              <strong>{label}</strong>
              <span>{caption}</span>
              <span className="sr-only">(opens in a new tab)</span>
            </a>
          ))}
        </nav>
      </div>
    </header>
  )
}
