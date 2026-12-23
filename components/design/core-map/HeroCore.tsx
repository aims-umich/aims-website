"use client";

import dynamic from "next/dynamic";
import {
  Component,
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { BearingScale, CoreDrawing } from "./CoreDrawing";
import { solveAt } from "./physics";
import { RAMP_CSS, RAMP_MAX, RAMP_MIN, SIN_E, VIEW } from "./view";

const CoreScene = dynamic(() => import("./CoreScene"), { ssr: false });

/** Where the drums settle once the page has loaded. */
const OPENING_BEARING = 62;
const TICKS = [0.5, 0.75, 1, 1.25, 1.5];
const rampAt = (p: number) => ((p - RAMP_MIN) / (RAMP_MAX - RAMP_MIN)) * 100;

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const m = window.matchMedia(REDUCED);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/** If WebGL cannot start, the drawing underneath simply stays. */
class SceneBoundary extends Component<{ onFail: () => void; children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export function HeroCore({ children }: { children: ReactNode }) {
  // null until the opening move: every drum faces the fuel.
  const [bearing, setBearing] = useState<number | null>(null);
  const [mode, setMode] = useState<"drawing" | "model">("drawing");
  const [failed, setFailed] = useState(false);
  const reduced = useSyncExternalStore<boolean | null>(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => null,
  );
  const box = useRef<HTMLDivElement>(null);
  const marker = useRef<HTMLSpanElement>(null);
  const readout = useRef<HTMLOutputElement>(null);

  const still = reduced === true || failed;
  const degrees = bearing ?? (still ? OPENING_BEARING : null);
  const radians = degrees === null ? null : (degrees * Math.PI) / 180;

  const report = useCallback((power: number) => {
    if (marker.current) marker.current.style.left = `${rampAt(power)}%`;
    if (readout.current) readout.current.textContent = power.toFixed(2);
  }, []);

  // Without the live model, the readout comes from the settled solution.
  useEffect(() => {
    if (!still) return;
    const m = solveAt(radians);
    report(m.power[m.hottest]);
  }, [still, radians, report]);

  const onReady = useCallback(() => {
    setMode("model");
    setBearing((b) => b ?? OPENING_BEARING);
  }, []);

  useEffect(() => {
    const el = box.current?.closest("section");
    if (!el || still) return;
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !box.current?.contains(e.target as Node)) return;
      if ((e.target as Element).closest?.("[data-quiet]")) return;
      const r = box.current!.getBoundingClientRect();
      const unit = r.width / VIEW.w;
      const x = (e.clientX - r.left) / unit + VIEW.x;
      const y = -((e.clientY - r.top) / unit + VIEW.y) / SIN_E - 1;
      if (Math.hypot(x, y) < 0.8) return;
      setBearing((Math.round((Math.atan2(x, y) * 180) / Math.PI) + 360) % 360);
    };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerdown", move);
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerdown", move);
    };
  }, [still]);

  return (
    <>
      <div
        ref={box}
        className="cm-core"
        data-mode={still ? "drawing" : mode}
        role="img"
        aria-label="Model of a reactor core: a hexagonal lattice of fuel cells, each showing its relative power, ringed by rotating control drums"
      >
        <BearingScale bearing={radians} />
        <CoreDrawing bearing={still ? radians : null} />
        {reduced === false && !failed && (
          <SceneBoundary onFail={() => setFailed(true)}>
            <CoreScene bearing={radians} onReady={onReady} onPeak={report} />
          </SceneBoundary>
        )}
      </div>

      {children}

      <div className="cm-instrument" data-quiet>
        <label htmlFor="cm-bearing">
          Turn the drums <output>{degrees === null ? "" : `${degrees}\u00b0`}</output>
        </label>
        <input
          id="cm-bearing"
          type="range"
          min={0}
          max={360}
          step={1}
          value={degrees ?? 0}
          onChange={(e) => setBearing(Number(e.target.value))}
          aria-valuetext={`Bearing ${degrees ?? 0} degrees`}
        />
        <div className="cm-legend">
          <p>
            Hottest cell, relative power <output ref={readout}>{OPENING_PEAK.toFixed(2)}</output>
          </p>
          <div className="cm-ramp" style={{ backgroundImage: RAMP_CSS }}>
            <span ref={marker} style={{ left: `${rampAt(OPENING_PEAK).toFixed(2)}%` }} />
          </div>
          <div className="cm-ticks" aria-hidden="true">
            {TICKS.map((t) => (
              <span key={t} style={{ left: `${rampAt(t).toFixed(2)}%` }}>
                {t.toFixed(2)}
              </span>
            ))}
          </div>
          <small>Illustrative core, solved live in your browser</small>
        </div>
      </div>
    </>
  );
}

const OPENING_PEAK = (() => {
  const m = solveAt(null);
  return m.power[m.hottest];
})();
