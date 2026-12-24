"use client";

import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { enclose, toLatLng, type Atlas, type Place } from "./where-places";
import {
  createGlobeScene,
  degreesPerPixel,
  loadLand,
  zoomFor,
  type GlobeScene,
  type View,
} from "./where-scene";

/** Faces the lab's side of the world, with Europe and Africa coming into view. */
const HOME: View = { lat: 26, lng: -66, zoom: 1 };
const TURN = 2.6; // degrees per second
const MAX_SPIN = 110; // degrees per second, after a flick
const MAX_LAT = 68;
const MAX_ZOOM = 12;
const REST_MS = 2200;

type Box = { left: number; top: number; right: number; bottom: number };
const overlaps = (a: Box, b: Box) =>
  a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;

const clamp = (v: number, low: number, high: number) => Math.min(high, Math.max(low, v));
const turnBetween = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;

/** The view that holds a place and everything it is connected to. */
function viewOf(place: Place, atlas: Atlas): View {
  const linked = atlas.places.filter((other) => place.linked.includes(other.label));
  const { center, radius } = enclose([place.at, ...linked.map((other) => other.at)]);
  const { lat, lng } = toLatLng(center);
  return { lat: clamp(lat, -MAX_LAT, MAX_LAT), lng, zoom: clamp(zoomFor(radius, 0.6), 1, MAX_ZOOM) };
}

/** Everything that moves: turning, flights to a place, dragging, and the labels that follow. */
function createPilot(
  canvas: HTMLCanvasElement,
  scene: GlobeScene,
  frame: { orb: HTMLElement | SVGElement; view: HTMLElement },
  on: { select: (label: string | null) => void; hover: (label: string | null) => void },
) {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const view: View = { ...HOME };
  let atlas: Atlas = { places: [], links: [], groups: [] };
  let selected: string | null = null;
  let hovered: string | null = null;
  let tags: { element: HTMLElement; place: Place; width: number; height: number; side: number }[] = [];
  let radius = 1;
  let bounds: Box = { left: 0, top: 0, right: 0, bottom: 0 };
  let flight: { from: View; turn: number; to: View; t: number; seconds: number } | null = null;
  let drag: { id: number; x: number; y: number; far: number } | null = null;
  let spin = { lng: 0, lat: 0 };
  let speed = 0;
  let restUntil = 0;
  let restTimer = 0;
  let pointerInside = false;
  let onScreen = false;
  let raf = 0;
  let last = 0;
  let lastMove = 0;

  const mayTurn = () =>
    !reduced.matches && !selected && !hovered && !drag && !flight && !pointerInside;

  const placeTags = () => {
    const taken: Box[] = [];
    // The mark of every named place is kept clear, whichever label comes first.
    const marks = tags.map(({ place }) => scene.project(place.at));
    marks.forEach((at) => {
      if (at) taken.push({ left: at.x - 6, right: at.x + 6, top: at.y - 6, bottom: at.y + 6 });
    });
    const chosen = marks[0];
    tags.forEach((tag, i) => {
      const at = marks[i];
      if (!at) {
        tag.element.style.opacity = "0";
        return;
      }
      const { width: w, height: h } = tag;
      const outward = i > 0 && chosen && at.x < chosen.x ? 1 : 0;
      const spots = [
        [at.x + 13, at.y - h / 2],
        [at.x - 13 - w, at.y - h / 2],
        [at.x - w / 2, at.y - 12 - h],
        [at.x - w / 2, at.y + 12],
        [at.x + 8, at.y - 9 - h],
        [at.x - 8 - w, at.y - 9 - h],
        [at.x + 8, at.y + 9],
        [at.x - 8 - w, at.y + 9],
      ];
      // Stay where it was if that still fits, so labels do not flicker between sides.
      const order = [tag.side, outward, 1 - outward, 2, 3, 4, 5, 6, 7].filter((side) => side >= 0);
      const side = order.find((option) => {
        const [x, y] = spots[option];
        const box = { left: x - 4, right: x + w + 4, top: y, bottom: y + h };
        const inside =
          x >= bounds.left && x + w <= bounds.right && y >= bounds.top && y + h <= bounds.bottom;
        return inside && !taken.some((other) => overlaps(box, other));
      });
      tag.side = side ?? -1;
      tag.element.style.opacity = side === undefined ? "0" : "1";
      if (side === undefined) return;
      const [x, y] = spots[side];
      tag.element.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      taken.push({ left: x - 4, right: x + w + 4, top: y, bottom: y + h });
    });
  };

  const step = (now: number) => {
    raf = 0;
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0;
    last = now;
    let moving = false;

    if (flight) {
      flight.t = Math.min(1, flight.t + dt / flight.seconds);
      const { t, from, to, turn } = flight;
      const k = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
      view.lat = from.lat + (to.lat - from.lat) * k;
      view.lng = from.lng + turn * k;
      // Pull back on the way, more for a longer trip, so the ground passes at a readable pace.
      const back = 1 - Math.min(0.6, Math.abs(turn) / 90) * Math.sin(Math.PI * k);
      const zoom = from.zoom * (to.zoom / from.zoom) ** k;
      view.zoom = zoom > 1 ? Math.max(1, zoom * back) : zoom;
      if (t === 1) {
        flight = null;
        // On arrival, every label may choose its best side again.
        for (const tag of tags) tag.side = -1;
      }
      moving = true;
    } else if (!drag && (spin.lng || spin.lat)) {
      view.lng += spin.lng * dt;
      view.lat = clamp(view.lat + spin.lat * dt, -MAX_LAT, MAX_LAT);
      const decay = Math.exp(-dt * 3.4);
      spin = { lng: spin.lng * decay, lat: spin.lat * decay };
      if (Math.hypot(spin.lng, spin.lat) < 0.4) spin = { lng: 0, lat: 0 };
      moving = true;
    }

    const goal = mayTurn() && now >= restUntil ? TURN : 0;
    speed += (goal - speed) * (1 - Math.exp(-dt * 4));
    if (Math.abs(speed - goal) < 0.01) speed = goal;
    if (speed) {
      view.lng += speed * dt;
      moving = true;
    }
    if (scene.advance(dt)) moving = true;

    scene.look(view);
    scene.render();
    placeTags();
    canvas.dataset.ready = "true";
    if (moving || drag || goal) request();
  };
  const request = () => {
    if (!raf && onScreen && !document.hidden) raf = requestAnimationFrame(step);
  };
  const wake = () => {
    if (!raf) last = 0;
    request();
  };
  /** Hold still for a moment after the visitor lets go, then drift again. */
  const rest = () => {
    restUntil = performance.now() + REST_MS;
    clearTimeout(restTimer);
    restTimer = window.setTimeout(wake, REST_MS + 20);
    wake();
  };

  const flyTo = (to: View) => {
    spin = { lng: 0, lat: 0 };
    speed = 0;
    const turn = turnBetween(view.lng, to.lng);
    if (reduced.matches) {
      flight = null;
      Object.assign(view, to);
    } else {
      const trip = Math.hypot(turn, to.lat - view.lat);
      const seconds = clamp(0.75 + trip / 130 + Math.abs(Math.log(to.zoom / view.zoom)) * 0.2, 0.7, 1.9);
      flight = { from: { ...view }, turn, to, t: 0, seconds };
    }
    wake();
  };

  const fit = () => {
    const box = canvas.getBoundingClientRect();
    const orb = frame.orb.getBoundingClientRect();
    const free = frame.view.getBoundingClientRect();
    if (!box.width || !box.height || !orb.width) return;
    radius = orb.width / 2;
    bounds = {
      left: free.left - box.left,
      right: free.right - box.left,
      top: free.top - box.top + 8,
      bottom: free.bottom - box.top - 8,
    };
    scene.place({
      width: box.width,
      height: box.height,
      x: orb.left + radius - box.left,
      y: orb.top + radius - box.top,
      radius,
      pixelRatio: Math.min(window.devicePixelRatio || 1, 2),
    });
    wake();
  };

  const pick = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    let best = event.pointerType === "mouse" ? 16 : 26;
    let found: string | null = null;
    for (const place of atlas.places) {
      const at = scene.project(place.at);
      const distance = at ? Math.hypot(at.x - x, at.y - y) : Infinity;
      if (distance < best) {
        best = distance;
        found = place.label;
      }
    }
    return found;
  };

  const down = (event: PointerEvent) => {
    if (event.button !== 0) return;
    canvas.setPointerCapture(event.pointerId);
    drag = { id: event.pointerId, x: event.clientX, y: event.clientY, far: 0 };
    spin = { lng: 0, lat: 0 };
    flight = null;
    speed = 0;
  };
  const move = (event: PointerEvent) => {
    if (event.pointerType === "mouse") pointerInside = true;
    if (!drag) {
      const found = pick(event);
      canvas.dataset.over = found ? "place" : "globe";
      if (found !== hovered) on.hover(found);
      return;
    }
    if (event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    // A finger moving up or down scrolls the page, so it never tips the globe.
    const dy = event.pointerType === "touch" ? 0 : event.clientY - drag.y;
    drag.far += Math.hypot(dx, dy);
    drag.x = event.clientX;
    drag.y = event.clientY;
    if (drag.far < 4) return;
    canvas.dataset.over = "drag";
    const scale = degreesPerPixel(radius, view.zoom);
    const lng = (-dx * scale) / Math.max(0.4, Math.cos((view.lat * Math.PI) / 180));
    view.lng += lng;
    view.lat = clamp(view.lat + dy * scale, -MAX_LAT, MAX_LAT);
    if (!reduced.matches)
      spin = {
        lng: clamp(spin.lng * 0.6 + lng * 60 * 0.4, -MAX_SPIN, MAX_SPIN),
        lat: clamp(spin.lat * 0.6 + dy * scale * 60 * 0.4, -MAX_SPIN, MAX_SPIN),
      };
    lastMove = event.timeStamp;
    wake();
  };
  const up = (event: PointerEvent) => {
    if (!drag || event.pointerId !== drag.id) return;
    const tapped = drag.far < 4 && event.type === "pointerup";
    drag = null;
    // A pause before letting go means "stop here".
    if (event.type !== "pointerup" || event.timeStamp - lastMove > 60) spin = { lng: 0, lat: 0 };
    canvas.dataset.over = "globe";
    if (tapped) {
      const found = pick(event);
      on.select(found === selected ? null : found);
    }
    rest();
  };
  const leave = () => {
    pointerInside = false;
    if (hovered) on.hover(null);
    rest();
  };

  canvas.addEventListener("pointerdown", down);
  canvas.addEventListener("pointermove", move);
  canvas.addEventListener("pointerup", up);
  canvas.addEventListener("pointercancel", up);
  canvas.addEventListener("pointerleave", leave);
  const resize = new ResizeObserver(fit);
  resize.observe(canvas);
  resize.observe(frame.view);
  const visible = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    if (onScreen) wake();
  });
  visible.observe(canvas);
  document.addEventListener("visibilitychange", wake);
  reduced.addEventListener("change", wake);
  fit();

  return {
    setAtlas(next: Atlas) {
      atlas = next;
      scene.setAtlas(next);
      scene.setFocus(selected, hovered, true);
      wake();
    },
    focus(nextSelected: string | null, nextHovered: string | null) {
      const changed = nextSelected !== selected;
      const wasHovering = hovered !== null;
      selected = nextSelected;
      hovered = nextHovered;
      scene.setFocus(selected, hovered, reduced.matches);
      if (changed) {
        const place = atlas.places.find((other) => other.label === selected);
        flyTo(place ? viewOf(place, atlas) : { lat: HOME.lat, lng: view.lng, zoom: 1 });
      }
      if (changed || (wasHovering && !hovered)) rest();
      wake();
    },
    setTags(next: { element: HTMLElement; place: Place }[]) {
      tags = next.map(({ element, place }) => ({
        element,
        place,
        width: element.offsetWidth,
        height: element.offsetHeight,
        side: tags.find((tag) => tag.element === element)?.side ?? -1,
      }));
      wake();
    },
    dispose() {
      cancelAnimationFrame(raf);
      clearTimeout(restTimer);
      resize.disconnect();
      visible.disconnect();
      canvas.removeEventListener("pointerdown", down);
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerup", up);
      canvas.removeEventListener("pointercancel", up);
      canvas.removeEventListener("pointerleave", leave);
      document.removeEventListener("visibilitychange", wake);
      reduced.removeEventListener("change", wake);
      scene.dispose();
    },
  };
}

type Pilot = ReturnType<typeof createPilot>;

function readPalette(element: Element) {
  const style = getComputedStyle(element);
  const token = (name: string) => style.getPropertyValue(`--color-${name}`);
  return {
    abyss: token("navy-abyss"),
    navy: token("navy"),
    raised: token("navy-raised"),
    line: token("navy-line-strong"),
    soft: token("navy-soft"),
    white: "#ffffff",
    maize: token("maize"),
  };
}

const hasWebGL = () => document.createElement("canvas").getContext("webgl2") !== null;

export default function WhereGlobe({
  atlas,
  selected,
  hovered,
  orb,
  view,
  onSelect,
  onHover,
  onUnavailable,
}: {
  atlas: Atlas;
  selected: string | null;
  hovered: string | null;
  /** The still globe, which marks where the live one goes, and the space around it. */
  orb: RefObject<SVGSVGElement | null>;
  view: RefObject<HTMLDivElement | null>;
  onSelect: (label: string | null) => void;
  onHover: (label: string | null) => void;
  onUnavailable: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const [pilot, setPilot] = useState<Pilot | null>(null);

  useEffect(() => {
    if (!canvas.current || !orb.current || !view.current) return;
    if (!hasWebGL()) {
      onUnavailable();
      return;
    }
    let live = true;
    let made: Pilot | null = null;
    const surface = canvas.current;
    const frame = { orb: orb.current, view: view.current };
    loadLand()
      .then((land) => {
        if (!live) return;
        const scene = createGlobeScene(surface, readPalette(surface), land);
        made = createPilot(surface, scene, frame, { select: onSelect, hover: onHover });
        setPilot(made);
      })
      .catch(() => live && onUnavailable());
    return () => {
      live = false;
      made?.dispose();
      setPilot(null);
    };
  }, [orb, view, onSelect, onHover, onUnavailable]);

  useEffect(() => pilot?.setAtlas(atlas), [pilot, atlas]);
  useEffect(() => pilot?.focus(selected, hovered), [pilot, atlas, selected, hovered]);

  /** Named on the globe: the choice, what the pointer is on, then the choice's connections. */
  const named = useMemo(() => {
    const chosen = atlas.places.find((place) => place.label === selected);
    const order = [selected, hovered, ...(chosen?.linked ?? [])];
    return [...new Set(order)].flatMap(
      (label) => atlas.places.find((place) => place.label === label) ?? [],
    );
  }, [atlas, selected, hovered]);

  useEffect(() => {
    const elements = labels.current?.children;
    if (!elements) return;
    pilot?.setTags(
      named.map((place, i) => ({ place, element: elements[i] as HTMLElement })),
    );
  }, [pilot, named]);

  return (
    <>
      <canvas ref={canvas} className="where-canvas" aria-hidden />
      <div ref={labels} className="where-tags" aria-hidden>
        {named.map((place) => (
          <span key={place.label} data-chosen={place.label === selected || undefined}>
            {place.label}
          </span>
        ))}
      </div>
    </>
  );
}
