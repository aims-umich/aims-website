import type { MouseEvent } from "react";

/**
 * In-page links glide because of a site-wide smooth-scroll rule that CSS here
 * cannot override. When motion is reduced, go straight to the target.
 */
export function jump(event: MouseEvent<HTMLAnchorElement>) {
  if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const { hash } = event.currentTarget;
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  event.preventDefault();
  history.pushState(null, "", hash);
  target.scrollIntoView({ behavior: "instant" });
}
