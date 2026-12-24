"use client";

import { type ReactNode, useEffect, useRef } from "react";
import type { GroupId } from "@/components/site/nav";
import { ramp } from "./core-model";
import { COUNT, type Cell, type Frame, labelSize, mechanisms } from "./mechanisms";
import "./schematics.css";

// A change takes CHANGE seconds: the cells travel, each starting up to STAGGER
// later than the first, while the old lines fade out and the new ones fade in.
// On the home page the caption arrives with the new lines (home.css).
const CHANGE = 0.6;
const STAGGER = 0.12;
const MORPH = CHANGE - STAGGER;
const LINES_OUT = 0.15;
const LINES_IN = 0.35;

const blank = (): Cell => ({ x: 0, y: 0, r: 0, v: 0, alpha: 0, hex: 0, square: 0 });
const ease = (u: number) => (u < 0.5 ? 8 * u ** 4 : 1 - (-2 * u + 2) ** 4 / 2);

// Outline of each shape at 24 angles, so any two can be blended.
const SIDES = 24;
const outline = Array.from({ length: SIDES }, (_, k) => {
  const a = (k / SIDES) * Math.PI * 2;
  const sixth = ((a + Math.PI / 6) % (Math.PI / 3)) - Math.PI / 6;
  const hex = Math.cos(Math.PI / 6) / Math.cos(Math.PI / 6 - Math.abs(sixth));
  return {
    cos: Math.cos(a),
    sin: Math.sin(a),
    hex,
    square: 1 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))),
  };
});

function paint(ctx: CanvasRenderingContext2D, c: Cell) {
  if (c.alpha <= 0.01) return;
  ctx.fillStyle = ramp(c.v, c.alpha);
  ctx.beginPath();
  if (c.hex + c.square < 0.01) {
    ctx.arc(c.x, c.y, c.r, 0, Math.PI * 2);
  } else {
    const round = 1 - c.hex - c.square;
    for (const p of outline) {
      const k = c.r * (round + c.hex * p.hex + c.square * p.square);
      ctx.lineTo(c.x + p.cos * k, c.y + p.sin * k);
    }
    ctx.closePath();
  }
  ctx.fill();
}

/**
 * Draws one group's schematic. When `scene` changes, the same cells travel to
 * their place in the next one. A diagram always arrives in its finished state
 * and then runs, so what is on screen matches its caption from the start.
 *
 * It fills the width of its box; the page gives it a height. Its labels grow with it. It
 * is drawn for the ground it stands on, which it reads from `--ground`: a Section and a
 * PageHead set that, and any other box has to.
 */
export default function MechanismCanvas({ scene, label }: { scene: GroupId; label: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const setScene = useRef<(next: GroupId) => void>(() => {});

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const style = getComputedStyle(canvas);
    const frame: Frame = {
      w: 0,
      h: 0,
      label: 0,
      ground: "",
      sans: style.fontFamily,
      math: style.getPropertyValue("--font-stix") || "serif",
    };
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    const from = Array.from({ length: COUNT }, blank);
    const now = Array.from({ length: COUNT }, blank);
    const target = blank();
    let current = scene;
    let previous: { id: GroupId; t: number; lines: number } | null = null;
    let t = mechanisms[current].still;
    let morph = CHANGE;
    /** Opacity of the current diagram's lines. */
    let lines = 1;
    let raf = 0;
    let last = 0;
    let onScreen = false;

    const draw = () => {
      const { w, h } = frame;
      // No diagram fits in less, and there is less while the page's styles are loading.
      if (Math.min(w, h) < 120) return;
      const ratio = canvas.width / w;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const mechanism = mechanisms[current];
      const time = reduced.matches ? mechanism.still : t;
      const moving = previous !== null && morph < CHANGE;

      if (moving && previous) {
        ctx.globalAlpha = previous.lines * Math.max(0, 1 - morph / LINES_OUT);
        if (ctx.globalAlpha > 0) mechanisms[previous.id].under(ctx, previous.t, frame);
      }
      lines = moving ? Math.max(0, (morph - LINES_IN) / (CHANGE - LINES_IN)) : 1;
      ctx.globalAlpha = lines;
      if (lines > 0) mechanism.under(ctx, time, frame);

      ctx.globalAlpha = 1;
      for (let i = 0; i < COUNT; i++) {
        mechanism.cell(i, time, frame, target);
        const c = now[i];
        if (moving) {
          const u = ease(Math.min(1, Math.max(0, (morph - (i / COUNT) * STAGGER) / MORPH)));
          const a = from[i];
          c.x = a.x + (target.x - a.x) * u;
          c.y = a.y + (target.y - a.y) * u;
          c.r = a.r + (target.r - a.r) * u;
          c.v = a.v + (target.v - a.v) * u;
          c.alpha = a.alpha + (target.alpha - a.alpha) * u;
          c.hex = a.hex + (target.hex - a.hex) * u;
          c.square = a.square + (target.square - a.square) * u;
        } else {
          Object.assign(c, target);
        }
        paint(ctx, c);
      }
      ctx.globalAlpha = lines;
      if (lines > 0) mechanism.over?.(ctx, time, frame);
      ctx.globalAlpha = 1;
    };

    const step = (stamp: number) => {
      raf = 0;
      const dt = last ? Math.min((stamp - last) / 1000, 0.05) : 0;
      last = stamp;
      morph += dt;
      // Hold each mechanism still until its cells have arrived.
      if (morph >= CHANGE) t += dt * (mechanisms[current].rate ?? 1);
      draw();
      schedule();
    };
    const schedule = () => {
      if (!raf && onScreen && !document.hidden && !reduced.matches) raf = requestAnimationFrame(step);
    };
    const wake = () => {
      last = 0;
      draw();
      schedule();
    };

    setScene.current = (next) => {
      if (next === current) return;
      previous = { id: current, t: reduced.matches ? mechanisms[current].still : t, lines };
      now.forEach((c, i) => Object.assign(from[i], c));
      current = next;
      t = mechanisms[current].still;
      morph = reduced.matches || !onScreen ? CHANGE : 0;
      wake();
    };

    const fit = () => {
      const { width, height } = canvas.getBoundingClientRect();
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      frame.w = width;
      frame.h = height;
      frame.label = labelSize(width);
      frame.ground = style.getPropertyValue("--ground");
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      draw();
    };

    fit();
    // The math face is only requested by this canvas, so repaint when it lands.
    document.fonts.addEventListener("loadingdone", draw);
    const resize = new ResizeObserver(fit);
    resize.observe(canvas);
    const visible = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) {
        t = mechanisms[current].still;
        wake();
      }
    });
    visible.observe(canvas);
    document.addEventListener("visibilitychange", wake);
    reduced.addEventListener("change", wake);

    return () => {
      cancelAnimationFrame(raf);
      document.fonts.removeEventListener("loadingdone", draw);
      resize.disconnect();
      visible.disconnect();
      document.removeEventListener("visibilitychange", wake);
      reduced.removeEventListener("change", wake);
      setScene.current = () => {};
    };
    // The first scene is read once; later changes go through setScene.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    setScene.current(scene);
  }, [scene]);

  return <canvas ref={canvasRef} className="schematic" role="img" aria-label={label} />;
}

/** What a schematic shows, and that it shows no measured data. */
export function SchematicCaption({ children }: { children: ReactNode }) {
  return (
    <p className="ui-caption schematic-caption">
      {children}
      <span>Illustrative</span>
    </p>
  );
}
