"use client";

import { type CSSProperties, useEffect, useState } from "react";
import JumpLink from "@/components/ui/JumpLink";

type Name = { id: string; title: string };

// The home page's wheel, driven by the page instead of by tabs. Three turns of the
// five values fill the whole rim, so it can keep turning the same way.
const TURNS = 3;
const TICKS_PER_STEP = 5;
const REACH = 2;

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Rim marks on a circle of radius 100, one long mark at each name. */
const marks = (slots: number, long: boolean) =>
  Array.from({ length: slots * TICKS_PER_STEP }, (_, i) => i)
    .filter((i) => (i % TICKS_PER_STEP === 0) === long)
    .map((i) => {
      const a = (i / (slots * TICKS_PER_STEP)) * Math.PI * 2;
      const at = (r: number) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
      return `M${at(100)}L${at(long ? 103.4 : 101.6)}`;
    })
    .join("");

/**
 * The way through the five values, which are the sections that follow it. On wide
 * screens it is the lab's wheel, held beside the text and turned by reading or by
 * choosing a name. On small ones it is a row of the names under the header.
 */
export default function ValuesNav({ values }: { values: Name[] }) {
  const [turn, setTurn] = useState(0);
  const count = values.length;
  const active = mod(turn, count);

  useEffect(() => {
    const sections = values.map(({ id }) => document.getElementById(id)!);
    // Being read: the last section that has passed a line in the upper half of the
    // window, or the first one while none has. Read on every scroll rather than
    // observed, so that a jump over all five of them counts too.
    const read = () => {
      const line = window.innerHeight * 0.4;
      const passed = sections.findLastIndex((it) => it.getBoundingClientRect().top <= line);
      const index = Math.max(passed, 0);
      // The short way round, which is also where the visible name is.
      setTurn((now) => now + mod(index - now + REACH, count) - REACH);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [values, count]);

  const slots = count * TURNS;
  const step = 360 / slots;

  return (
    <>
      <nav className="life-strip" aria-label="Core values">
        <ul className="ui-wrap">
          {values.map(({ id, title }, i) => (
            <li key={id}>
              <JumpLink href={`#${id}`} aria-current={i === active ? "location" : undefined}>
                {title}
              </JumpLink>
            </li>
          ))}
        </ul>
      </nav>

      <nav className="life-track" aria-label="Core values">
        <div className="life-wheel">
          <svg
            viewBox="-104 -104 208 208"
            className="life-rim"
            style={{ "--turn": -turn * step } as CSSProperties}
            aria-hidden
          >
            <circle r="100" />
            <path d={marks(slots, false)} />
            <path d={marks(slots, true)} className="life-rim-long" />
          </svg>
          <svg viewBox="-104 -104 208 208" className="life-index" aria-hidden>
            <path d="M96.9 -15.35A98.1 98.1 0 0 1 96.9 15.35" />
          </svg>
          <ul>
            {Array.from({ length: slots }, (_, slot) => {
              const { id, title } = values[slot % count];
              const offset = mod(slot - turn + REACH, slots) - REACH;
              const shown = offset <= REACH;
              return (
                <li
                  key={slot}
                  className="life-slot"
                  data-distance={shown ? Math.abs(offset) : undefined}
                  style={{ "--angle": (slot - turn) * step } as CSSProperties}
                  aria-hidden={!shown || undefined}
                >
                  {shown ? (
                    <JumpLink
                      href={`#${id}`}
                      aria-current={offset === 0 ? "location" : undefined}
                    >
                      {title}
                    </JumpLink>
                  ) : (
                    <span>{title}</span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      </nav>
    </>
  );
}
