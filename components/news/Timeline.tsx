"use client";

import Link from "next/link";
import { type CSSProperties, useState } from "react";
import Bone from "@/components/ui/Bone";
import { type Story, yearOf } from "./stories";
import StoryPicture, { Dateline } from "./StoryPicture";

/** Closest two year names may stand, as a share of the width. */
const APART = 0.1;

const at = (share: number) => ({ "--at": `${(share * 100).toFixed(3)}%` }) as CSSProperties;

/**
 * Every story on one line, the oldest at the left: dragging along it goes through
 * their pictures. A featured story has a taller mark, and the newest of them is shown
 * first. `stories` is newest first and not empty.
 */
export default function Timeline({ stories }: { stories: Story[] }) {
  const line = [...stories].reverse();
  const [chosen, setChosen] = useState(() => (stories.find((s) => s.featured) ?? stories[0]).id);
  // A story that is gone after an admin's change gives way to the newest.
  const found = line.findIndex(({ id }) => id === chosen);
  const index = found < 0 ? line.length - 1 : found;
  const story = line[index];

  /** The last two pictures that are ready, the latest one last. */
  const [loaded, setLoaded] = useState([story.id]);
  const layers = [...loaded.filter((id) => id !== story.id), story.id].flatMap(
    (id) => line.find((other) => other.id === id) ?? [],
  );
  const show = (id: string) => setLoaded((ids) => [...ids.filter((other) => other !== id), id].slice(-2));

  const share = (i: number) => (line.length > 1 ? i / (line.length - 1) : 0);
  const names: { year: number; share: number }[] = [];
  line.forEach((other, i) => {
    const year = yearOf(other);
    const last = names.at(-1);
    if (!last || (year !== last.year && share(i) - last.share >= APART))
      names.push({ year, share: share(i) });
  });

  return (
    <div>
      {/* For the pointer only: the title below is the same link. */}
      <Link href={`/news/${story.slug}`} className="newsroom-cover" tabIndex={-1} aria-hidden>
        {layers.map((layer) => (
          <span
            key={layer.id}
            className="newsroom-layer"
            data-ready={loaded.includes(layer.id) || !layer.image_url || undefined}
          >
            <StoryPicture
              story={layer}
              eager
              sizes="(min-width: 900px) 48vw, 92vw"
              onDone={() => show(layer.id)}
            />
          </span>
        ))}
      </Link>
      {line.length > 1 && (
        <>
          <div className="newsroom-scrub">
            {line.map((other, i) => (
              <i key={other.id} style={at(share(i))} data-featured={other.featured || undefined} />
            ))}
            <input
              type="range"
              aria-label="Go through the stories by date"
              min={0}
              max={line.length - 1}
              value={index}
              aria-valuetext={`${story.date}: ${story.title}`}
              onChange={(event) => {
                const next = line[Number(event.target.value)].id;
                setChosen(next);
                if (loaded.includes(next)) show(next);
              }}
            />
          </div>
          <div className="newsroom-scrub-years" aria-hidden>
            {names.map((name) => (
              <span
                // Not the year: a story may stand apart from the others of its year.
                key={name.share}
                style={at(name.share)}
                data-end={name.share > 1 - APART || undefined}
              >
                {name.year}
              </span>
            ))}
          </div>
        </>
      )}
      <div className="newsroom-now">
        <Dateline story={story} />
        <p className="ui-subheading">
          <Link href={`/news/${story.slug}`}>{story.title}</Link>
        </p>
      </div>
    </div>
  );
}

export function TimelineLoading() {
  return (
    <div aria-hidden>
      <div className="newsroom-cover">
        <Bone />
      </div>
      <div className="newsroom-scrub" />
      <div className="newsroom-scrub-years" />
      <div className="newsroom-now">
        <p className="newsroom-dateline">
          <Bone lines={1} />
        </p>
        <p className="ui-subheading">
          <Bone lines={2} />
        </p>
      </div>
    </div>
  );
}
