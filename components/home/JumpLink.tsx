"use client";

import type { ReactNode } from "react";

/** How long a jump keeps correcting itself while sections above are still loading. */
const SETTLE_MS = 6000;
const TAKEOVER = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

let release: (() => void) | null = null;

/** Hold the aim on a section until the page above it stops growing or the visitor takes over. */
function follow(target: Element) {
  release?.();
  let raf = 0;
  const aim = () => {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
      if (Math.abs(target.getBoundingClientRect().top - margin) > 2) target.scrollIntoView();
    });
  };
  const layout = new ResizeObserver(aim);
  const timer = window.setTimeout(() => release?.(), SETTLE_MS);
  const stop = () => {
    release = null;
    cancelAnimationFrame(raf);
    clearTimeout(timer);
    layout.disconnect();
    for (const type of TAKEOVER) window.removeEventListener(type, stop);
  };
  release = stop;
  layout.observe(document.body);
  for (const type of TAKEOVER) window.addEventListener(type, stop, { passive: true });
}

/** An in-page link that still lands on its section when content above it loads late. */
export default function JumpLink({
  href,
  className,
  children,
}: {
  href: `#${string}`;
  className?: string;
  children: ReactNode;
}) {
  return (
    <a
      href={href}
      className={className}
      onClick={() => {
        const target = document.getElementById(href.slice(1));
        if (target) follow(target);
      }}
    >
      {children}
    </a>
  );
}
