"use client";

import { useEffect, useRef } from "react";
import { createCoreScene, type CoreScene } from "./core-scene";
import { REST_ANGLE, type Drum } from "./drum";

const hasWebGL = () => document.createElement("canvas").getContext("webgl2") !== null;

/** Before anyone takes over, the drums follow a slow load cycle. */
const autoAngle = (t: number) => REST_ANGLE - 27 * (1 - Math.cos((t * Math.PI * 2) / 18));

export default function CoreCanvas({
  drum,
  onAngle,
  onUnavailable,
}: {
  drum: Drum;
  onAngle: (angle: number) => void;
  onUnavailable: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    let core: CoreScene;
    if (!hasWebGL()) {
      onUnavailable();
      return;
    }
    try {
      core = createCoreScene(canvas);
    } catch {
      // No WebGL: the still image underneath remains the hero.
      onUnavailable();
      return;
    }

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let ratio = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    let last = 0;
    let time = 0;
    let shown = REST_ANGLE;
    let onScreen = true;
    let slow = 0;
    let frames = 0;

    const fit = () => {
      const { width, height } = canvas.getBoundingClientRect();
      if (width && height) core.resize(width, height, ratio);
    };

    const step = (now: number) => {
      raf = 0;
      const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
      if (last && now - last > 24) slow++;
      frames++;
      last = now;

      if (reduced.matches) {
        shown = drum.angle();
        core.render(0, shown);
        canvas.dataset.ready = "true";
        return;
      }

      time += dt;
      if (!drum.isTaken()) {
        drum.drift(autoAngle(time));
        onAngle(drum.angle());
      }
      shown += (drum.angle() - shown) * (1 - Math.exp(-dt * 9));
      core.render(time, shown);
      canvas.dataset.ready = "true";

      // Step resolution down if this machine cannot hold the frame rate.
      if (frames === 90) {
        if (slow > 45 && ratio > 1) {
          ratio = Math.max(1, ratio * 0.7);
          fit();
        }
        frames = 0;
        slow = 0;
      }
      schedule();
    };
    const schedule = () => {
      if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(step);
    };
    const wake = () => {
      last = 0;
      schedule();
    };

    fit();
    wake();

    const resize = new ResizeObserver(() => {
      fit();
      wake();
    });
    resize.observe(canvas);
    const visible = new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      if (onScreen) wake();
    });
    visible.observe(canvas);
    document.addEventListener("visibilitychange", wake);
    reduced.addEventListener("change", wake);
    drum.onTake(schedule);

    return () => {
      cancelAnimationFrame(raf);
      resize.disconnect();
      visible.disconnect();
      document.removeEventListener("visibilitychange", wake);
      reduced.removeEventListener("change", wake);
      drum.onTake(() => {});
      core.dispose();
    };
  }, [drum, onAngle, onUnavailable]);

  return <canvas ref={canvasRef} className="home-core-canvas" aria-hidden />;
}
