"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { GroupGlyph } from "@/components/site/Glyphs";
import { research } from "./content";
import MechanismCanvas from "./MechanismCanvas";
import { Frame, Section, SectionHead, TextLink } from "@/components/ui/primitives";

const groups = research.groups;
const TINT = { data: false, art: true, diagram: "light" } as const;

/** Must match the query around the pinned layout in home.css. */
const PINNED =
  "(min-width: 1080px) and (min-height: 620px) and (prefers-reduced-motion: no-preference) and (scripting: enabled)";

/**
 * On large screens the stage sticks under the header while its tall track
 * scrolls past, and each group holds the stage for an equal share of the track.
 * Scrolling stays native. Everywhere else the groups are a plain stack.
 */
export default function ResearchFocus() {
  const [active, setActive] = useState(0);
  const track = useRef<HTMLDivElement>(null);
  const stage = useRef<HTMLDivElement>(null);

  /** Measured on every call, because late content above keeps moving the track. */
  const measure = useCallback(() => {
    if (!track.current || !stage.current || !window.matchMedia(PINNED).matches) return null;
    const rect = track.current.getBoundingClientRect();
    const top = parseFloat(getComputedStyle(stage.current).top);
    const dwell = (rect.height - stage.current.offsetHeight) / groups.length;
    return { dwell, start: rect.top - top, position: (top - rect.top) / dwell };
  }, []);

  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const at = measure();
      if (!at) return;
      setActive(Math.min(groups.length - 1, Math.max(0, Math.floor(at.position))));
      stage.current?.querySelectorAll<HTMLElement>("[data-tab]").forEach((tab, i) => {
        tab.style.setProperty("--seen", Math.min(1, Math.max(0, at.position - i)).toFixed(4));
      });
    };
    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    request();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
    };
  }, [measure]);

  /** Scroll the page to a group's stop, just past its start so rounding cannot land short. */
  const goTo = (index: number, behavior?: ScrollBehavior) => {
    const at = measure();
    if (at) window.scrollTo({ top: window.scrollY + at.start + at.dwell * (index + 0.05), behavior });
  };

  return (
    <Section id="research" labelledBy="research-title" ground="deep" className="home-research">
      <SectionHead
        className="home-research-head"
        heading={
          <h2 id="research-title" className="ui-heading">
            {research.heading}
          </h2>
        }
      >
        <p className="ui-body">{research.body}</p>
      </SectionHead>

      <div ref={track} className="home-track">
        <div ref={stage} className="home-stage">
          <nav className="home-tabs ui-wrap" aria-label="Research groups">
            {groups.map((group, i) => (
              <button
                key={group.id}
                type="button"
                data-tab
                aria-current={i === active || undefined}
                onClick={(event) => {
                  if (event.detail > 0) return goTo(i);
                  // From the keyboard, move focus along so the next Tab is this group's link.
                  goTo(i, "instant");
                  document.getElementById(`group-${group.id}`)?.focus({ preventScroll: true });
                }}
              >
                <GroupGlyph id={group.id} width={22} height={22} />
                {group.title}
              </button>
            ))}
          </nav>

          <div className="home-stage-body ui-wrap">
            <div className="home-groups">
              {groups.map((group, i) => (
                <article
                  key={group.id}
                  id={`group-${group.id}`}
                  className="home-group"
                  tabIndex={-1}
                  data-active={i === active || undefined}
                  // Every group stays in the tab order; reaching one brings the page to it.
                  onFocus={() => i !== active && goTo(i, "instant")}
                >
                  <h3 className="ui-title">{group.title}</h3>
                  <p className="home-group-line">{group.line}</p>
                  <div className="home-group-schematic">
                    <MechanismCanvas scene={group.id} label={group.caption} />
                    <p className="ui-caption home-schematic-caption">
                      {group.caption}
                      <span>Illustrative</span>
                    </p>
                  </div>
                  <div className="ui-reveal home-group-figure">
                    <Frame tint={TINT[group.figure]} className="home-figure">
                      <Image
                        src={group.image}
                        alt={group.alt}
                        fill
                        sizes="(min-width: 1080px) 36vw, 92vw"
                        data-figure={group.figure}
                      />
                    </Frame>
                    <TextLink href={group.href} about={`about ${group.title}`}>
                      {research.linkLabel}
                    </TextLink>
                  </div>
                </article>
              ))}
            </div>

            <div className="home-stage-schematic">
              <div className="home-stage-canvas">
                <MechanismCanvas scene={groups[active].id} label={groups[active].caption} />
              </div>
              <p key={groups[active].id} className="ui-caption home-schematic-caption">
                {groups[active].caption}
                <span>Illustrative</span>
              </p>
            </div>
          </div>
        </div>
      </div>
    </Section>
  );
}
