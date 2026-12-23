"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { hero } from "./content";
import { REST_ANGLE, createDrum } from "./drum";
import { jump } from "./jump";

const CoreCanvas = dynamic(() => import("./CoreCanvas"), { ssr: false });

const TICKS = Array.from({ length: 13 }, (_, i) => i * 15);

export default function Hero({ poster }: { poster: React.ReactNode }) {
  const [drum] = useState(createDrum);
  const [still, setStill] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const readout = useRef<HTMLSpanElement>(null);
  const scene = useRef<HTMLDivElement>(null);

  // The scene drives this up to 60 times a second, so it writes to the DOM
  // directly instead of going through React state.
  const show = useCallback((angle: number) => {
    const degrees = Math.round(angle);
    panel.current?.style.setProperty("--nc-angle", angle.toFixed(1));
    if (readout.current) readout.current.textContent = `${degrees}°`;
    if (input.current) {
      input.current.value = String(degrees);
      input.current.setAttribute("aria-valuetext", `${degrees} degrees`);
    }
  }, []);

  const onUnavailable = useCallback(() => setStill(true), []);

  const take = useCallback(
    (angle: number) => {
      drum.take(angle);
      show(drum.angle());
    },
    [drum, show],
  );

  // Dragging across the core turns the drums, the same as the slider.
  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    let from: { x: number; angle: number; id: number } | null = null;
    const down = (event: PointerEvent) => {
      if (event.button !== 0) return;
      from = { x: event.clientX, angle: drum.angle(), id: event.pointerId };
      el.setPointerCapture(event.pointerId);
    };
    const move = (event: PointerEvent) => {
      if (!from || event.pointerId !== from.id) return;
      const dx = event.clientX - from.x;
      if (Math.abs(dx) < 3 && !drum.isTaken()) return;
      take(from.angle + (dx / Math.min(el.clientWidth, 900)) * 260);
    };
    const end = () => {
      from = null;
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", end);
    el.addEventListener("pointercancel", end);
    return () => {
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", end);
      el.removeEventListener("pointercancel", end);
    };
  }, [drum, take]);

  return (
    <section className="nc-hero" aria-label="AIMS Lab">
      <div ref={scene} className="nc-scene">
        {poster}
        <CoreCanvas drum={drum} onAngle={show} onUnavailable={onUnavailable} />
        <div className="nc-scene-shade" aria-hidden />
      </div>

      <div className="nc-hero-content nc-wrap">
        <div className="nc-hero-copy">
          <h1>{hero.name}</h1>
          <p className="nc-hero-welcome">
            {hero.welcome}
            <span>{hero.university}</span>
          </p>
          <div className="nc-actions">
            <a href="#research" onClick={jump} className="nc-button nc-button-primary">
              See the research
            </a>
            <Link href="/members" className="nc-button">
              Meet the members
            </Link>
          </div>
        </div>

        <div
          ref={panel}
          className="nc-drum"
          hidden={still}
          style={{ "--nc-angle": REST_ANGLE } as React.CSSProperties}
        >
          <svg viewBox="-34 -26 60 52" className="nc-drum-dial" aria-hidden>
            <circle r="24" />
            <circle r="4" />
            <path d="M-24 0H-31" className="nc-drum-core" />
            <path
              d="M-11.27 -21.19A24 24 0 0 0 -11.27 21.19"
              className="nc-drum-absorber"
            />
          </svg>
          <label htmlFor="nc-drum-angle">Control drum angle</label>
          <span ref={readout} className="nc-drum-value" aria-hidden>
            {REST_ANGLE}°
          </span>
          <div className="nc-drum-track">
            <svg viewBox="0 0 180 10" preserveAspectRatio="none" aria-hidden>
              {TICKS.map((t) => (
                <path key={t} d={`M${t} ${t % 90 === 0 ? 0 : 4}V10`} vectorEffect="non-scaling-stroke" />
              ))}
            </svg>
            <input
              ref={input}
              id="nc-drum-angle"
              type="range"
              min={0}
              max={180}
              step={1}
              defaultValue={REST_ANGLE}
              aria-valuetext={`${REST_ANGLE} degrees`}
              onChange={(event) => take(Number(event.target.value))}
            />
          </div>
          <span className="nc-drum-end">Absorber in</span>
          <span className="nc-drum-end nc-drum-end-out">Absorber out</span>
        </div>
      </div>
    </section>
  );
}
