"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import still from "./atomic-still.webp";
import "./to-top.css";

/** How far down the page the button starts to be useful. */
const SHOW_AFTER = 300;

export default function BackToTop() {
  const [shown, setShown] = useState(false);

  // Scrolling down, away from the top. Narrow screens hide the button meanwhile.
  const [reading, setReading] = useState(false);

  useEffect(() => {
    let last = window.scrollY;
    const update = () => {
      const y = window.scrollY;
      setShown(y > SHOW_AFTER);
      if (Math.abs(y - last) < 8) return;
      const footer = document.querySelector(".site-footer")?.getBoundingClientRect();
      setReading(y > last && !(footer && footer.top < window.innerHeight));
      last = y;
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <div className="to-top" data-shown={shown || undefined} data-reading={reading || undefined}>
      {/* No behavior given: the page's own scroll style decides between a glide and a jump. */}
      <button type="button" aria-label="Back to top" onClick={() => window.scrollTo({ top: 0 })}>
        <picture>
          <source media="(prefers-reduced-motion: reduce)" srcSet={still.src} />
          <Image src="/atomic_symbol.gif" alt="" width={200} height={200} />
        </picture>
        Top
      </button>
    </div>
  );
}
