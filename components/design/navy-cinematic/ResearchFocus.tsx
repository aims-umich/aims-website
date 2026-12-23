"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "lucide-react";
import { research, type GroupId } from "./content";
import { GroupGlyph } from "./Glyphs";
import { jump } from "./jump";
import MechanismCanvas from "./MechanismCanvas";

export default function ResearchFocus() {
  const [active, setActive] = useState<GroupId>("reactors");
  const list = useRef<HTMLDivElement>(null);
  const current = research.groups.find((group) => group.id === active) ?? research.groups[0];

  // The group crossing the middle of the screen owns the shared schematic.
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries)
          if (entry.isIntersecting) setActive((entry.target as HTMLElement).dataset.group as GroupId);
      },
      { rootMargin: "-50% 0px -50% 0px" },
    );
    list.current?.querySelectorAll("[data-group]").forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <section id="research" className="nc-research" aria-labelledby="nc-research-title">
      <div className="nc-wrap nc-research-head">
        <h2 id="nc-research-title">{research.heading}</h2>
        <p>{research.body}</p>
      </div>

      <div className="nc-wrap nc-research-body">
        <div ref={list} className="nc-groups">
          {research.groups.map((group) => (
            <article key={group.id} id={`group-${group.id}`} data-group={group.id} className="nc-group">
              <h3>{group.title}</h3>
              <p className="nc-group-line">{group.line}</p>
              <div className="nc-group-inline">
                <MechanismCanvas scene={group.id} label={group.caption} />
                <p className="nc-caption">{group.caption}</p>
              </div>
              <div className="nc-figure">
                <Image
                  src={group.image}
                  alt={group.alt}
                  fill
                  sizes="(min-width: 1080px) 36vw, 92vw"
                />
              </div>
              <Link href={group.href} className="nc-link">
                {research.linkLabel}
                <span className="sr-only"> about {group.title}</span>
                <ArrowRight size={18} strokeWidth={1.75} aria-hidden />
              </Link>
            </article>
          ))}
        </div>

        <div className="nc-stage-column">
          <div className="nc-stage">
            <nav className="nc-index" aria-label="Research groups">
              {research.groups.map((group) => (
                <a
                  key={group.id}
                  href={`#group-${group.id}`}
                  onClick={jump}
                  aria-current={group.id === active ? "true" : undefined}
                >
                  <GroupGlyph id={group.id} width={22} height={22} />
                  <span>{group.title}</span>
                </a>
              ))}
            </nav>
            <div className="nc-stage-canvas">
              <MechanismCanvas scene={active} label={current.caption} />
            </div>
            <p className="nc-caption">{current.caption}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
