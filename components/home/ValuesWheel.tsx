"use client";

import Image from "next/image";
import { useRef, useState, type CSSProperties, type KeyboardEvent } from "react";
import { values } from "./values";

// Three turns of the five values fill the whole rim, so the wheel can keep
// turning the same way forever and every move is a plain rotation.
const SLOTS = values.length * 3;
const STEP = 360 / SLOTS;
const TICKS_PER_STEP = 5;
const REACH = Math.floor(values.length / 2);

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Rim marks, one long mark at each name. Drawn on a circle of radius 100. */
const marks = (long: boolean) =>
  Array.from({ length: SLOTS * TICKS_PER_STEP }, (_, i) => i)
    .filter((i) => (i % TICKS_PER_STEP === 0) === long)
    .map((i) => {
      const a = (i / (SLOTS * TICKS_PER_STEP)) * Math.PI * 2;
      const at = (r: number) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
      return `M${at(100)}L${at(long ? 103.4 : 101.6)}`;
    })
    .join("");
const LONG_MARKS = marks(true);
const SHORT_MARKS = marks(false);

/**
 * The lab's flywheel. The five values ride its rim, and choosing one turns the
 * wheel until that name faces its photo. In markup it is a vertical tab list.
 */
export default function ValuesWheel() {
  const [turn, setTurn] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const active = mod(turn, values.length);

  const onKeyDown = (event: KeyboardEvent) => {
    const moves: Record<string, number> = {
      ArrowDown: 1,
      ArrowRight: 1,
      ArrowUp: -1,
      ArrowLeft: -1,
      Home: -active,
      End: values.length - 1 - active,
    };
    if (!(event.key in moves)) return;
    event.preventDefault();
    // Take the short way round, which is also where the visible name is.
    const by = mod(moves[event.key] + REACH, values.length) - REACH;
    setTurn(turn + by);
    tabs.current[mod(turn + by, SLOTS)]?.focus({ preventScroll: true });
  };

  return (
    <div className="ui-wrap ui-halves values-stage">
      <div className="values-wheel">
        <svg
          viewBox="-104 -104 208 208"
          className="values-rim"
          style={{ "--turn": -turn * STEP } as CSSProperties}
          aria-hidden
        >
          <circle r="100" />
          <path d={SHORT_MARKS} />
          <path d={LONG_MARKS} className="values-rim-long" />
        </svg>
        <svg viewBox="-104 -104 208 208" className="values-index" aria-hidden>
          <path d="M96.9 -15.35A98.1 98.1 0 0 1 96.9 15.35" />
        </svg>

        <div role="tablist" aria-label="Core values" aria-orientation="vertical" onKeyDown={onKeyDown}>
          {Array.from({ length: SLOTS }, (_, slot) => {
            const value = values[slot % values.length];
            const offset = mod(slot - turn + REACH, SLOTS) - REACH;
            const shown = offset <= REACH;
            return (
              <div
                key={slot}
                role="presentation"
                className="values-slot"
                data-distance={shown ? Math.abs(offset) : undefined}
                style={{ "--angle": (slot - turn) * STEP } as CSSProperties}
              >
                {shown ? (
                  <button
                    ref={(el) => {
                      tabs.current[slot] = el;
                    }}
                    type="button"
                    role="tab"
                    id={`value-tab-${value.id}`}
                    aria-selected={offset === 0}
                    aria-controls={`value-${value.id}`}
                    tabIndex={offset === 0 ? 0 : -1}
                    onClick={() => setTurn(turn + offset)}
                  >
                    {value.title}
                  </button>
                ) : (
                  <span aria-hidden>{value.title}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="values-panels">
        {values.map((value, i) => (
          <div
            key={value.id}
            role="tabpanel"
            id={`value-${value.id}`}
            aria-labelledby={`value-tab-${value.id}`}
            className="values-panel"
            data-active={i === active || undefined}
          >
            <h3 className="sr-only">{value.title}</h3>
            <div className="values-photo">
              <Image
                src={value.photo}
                alt={value.alt}
                fill
                sizes="(min-width: 900px) 50vw, 100vw"
                style={{ objectPosition: value.focus }}
              />
            </div>
            <p className="ui-body">{value.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
