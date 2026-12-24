"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { hero } from "./content";
import { rampGradient } from "@/components/research/schematics/core-model";
import { REST_ANGLE, createDrum } from "./drum";
import { ButtonLink } from "@/components/ui/primitives";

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
    panel.current?.style.setProperty("--drum-angle", angle.toFixed(1));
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
    <section className="ui-section home-hero" aria-labelledby="hero-title">
      <div ref={scene} className="home-scene">
        {poster}
        <CoreCanvas drum={drum} onAngle={show} onUnavailable={onUnavailable} />
        <div className="home-scene-shade" aria-hidden />
      </div>

      <div className="home-hero-content ui-wrap">
        <div>
          <h1 id="hero-title" className="ui-display">
            <span className="sr-only">{hero.before}</span>
            {hero.name}
            <span className="sr-only">{hero.after}</span>
          </h1>
          <p className="home-hero-welcome">
            {hero.welcome}
            <span>{hero.university}</span>
          </p>
          <div className="home-actions">
            <ButtonLink href="#research" primary>
              See the research
            </ButtonLink>
            <ButtonLink href="/members">Meet the members</ButtonLink>
          </div>
        </div>

        <div
          ref={panel}
          className="home-readout"
          style={{ "--drum-angle": REST_ANGLE } as React.CSSProperties}
        >
          <div className="home-drum" hidden={still}>
            {/* One drum from above, with the core to its left. */}
            <svg viewBox="-34 -26 60 52" className="home-drum-dial" aria-hidden>
              <circle r="24" />
              <path d="M-26.5 0H-33" className="home-drum-core" />
              <path d="M-11 -19.05A22 22 0 0 0 -11 19.05" className="home-drum-absorber" />
            </svg>
            <label htmlFor="drum-angle">Control drum angle</label>
            <span ref={readout} className="home-drum-value" aria-hidden>
              {REST_ANGLE}°
            </span>
            <div className="home-drum-track">
              <svg viewBox="0 0 180 10" preserveAspectRatio="none" aria-hidden>
                {TICKS.map((t) => (
                  <path key={t} d={`M${t} ${t % 90 === 0 ? 0 : 4}V10`} vectorEffect="non-scaling-stroke" />
                ))}
              </svg>
              <input
                ref={input}
                id="drum-angle"
                type="range"
                min={0}
                max={180}
                step={1}
                defaultValue={REST_ANGLE}
                aria-valuetext={`${REST_ANGLE} degrees`}
                aria-describedby="drum-ends"
                onChange={(event) => take(Number(event.target.value))}
              />
            </div>
            <span className="home-drum-ends" id="drum-ends">
              <span>Absorber faces core</span>
              <span>Faces away</span>
            </span>
          </div>

          <div className="home-legend">
            <span>Relative power</span>
            <span className="home-legend-scale">
              <span>Low</span>
              <i style={{ background: rampGradient }} aria-hidden />
              <span>High</span>
            </span>
            <span className="home-legend-note">Illustrative</span>
          </div>
        </div>
      </div>
    </section>
  );
}
