"use client";

import Image, { type StaticImageData } from "next/image";
import { Play, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { preconnect } from "react-dom";
import { Section } from "@/components/ui/primitives";
import "./video.css";

/**
 * A film in the page. Nothing loads from YouTube until the visitor presses
 * play; the film then runs in the same frame while the section goes dark.
 */
export default function Video({
  id,
  heading,
  src,
  poster,
  posterAlt,
  side = "right",
}: {
  id: string;
  heading: string;
  /** A YouTube embed address. */
  src: string;
  poster: string | StaticImageData;
  posterAlt: string;
  /** Which side of the heading the screen is on, on wide screens. */
  side?: "left" | "right";
}) {
  const [playing, setPlaying] = useState(false);
  const player = useRef<HTMLIFrameElement>(null);
  const play = useRef<HTMLButtonElement>(null);
  const closed = useRef(false);

  // The pressed button leaves the page, so hand its focus to what replaced it.
  useEffect(() => {
    if (playing) player.current?.focus({ preventScroll: true });
    else if (closed.current) play.current?.focus({ preventScroll: true });
  }, [playing]);

  const close = () => {
    closed.current = true;
    setPlaying(false);
  };
  const warm = () => preconnect("https://www.youtube.com");

  return (
    <Section
      labelledBy={`${id}-title`}
      className="video"
      data-playing={playing || undefined}
    >
      <div className="ui-wrap ui-ledger video-layout" data-side={side}>
        <h2 id={`${id}-title`} className="ui-title">
          {heading}
        </h2>
        <div className="video-screen">
          {playing && (
            <iframe
              ref={player}
              src={`${src}${src.includes("?") ? "&" : "?"}autoplay=1`}
              title={heading}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              allowFullScreen
            />
          )}
          <Image src={poster} alt={posterAlt} fill sizes="(min-width: 1080px) 72vw, 100vw" />
          {!playing && (
            <button
              ref={play}
              type="button"
              className="video-play"
              aria-label={`Play video: ${heading}`}
              onClick={() => setPlaying(true)}
              onPointerEnter={warm}
              onFocus={warm}
            >
              <span>
                <Play size={26} strokeWidth={0} fill="currentColor" aria-hidden />
              </span>
            </button>
          )}
        </div>
        {playing && (
          <button type="button" className="video-close" onClick={close}>
            <X size={18} strokeWidth={1.75} aria-hidden />
            Close video
          </button>
        )}
      </div>
    </Section>
  );
}
