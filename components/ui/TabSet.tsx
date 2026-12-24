"use client";

import { type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";

/**
 * A few panels, one shown at a time. Left and right arrows, Home and End move
 * between the tabs. Every panel is in the page, so its text can still be indexed.
 */
export default function TabSet({
  label,
  tabs,
  initial = tabs[0]?.id,
}: {
  /** Names the set, for example "Core values". */
  label: string;
  tabs: readonly { id: string; label: ReactNode; content: ReactNode }[];
  /** The id of the tab to start on. */
  initial?: string;
}) {
  const [active, setActive] = useState(initial);
  const base = useId();
  const list = useRef<HTMLDivElement>(null);

  const onKeyDown = (event: KeyboardEvent) => {
    const now = tabs.findIndex((tab) => tab.id === active);
    const next = {
      ArrowLeft: (now - 1 + tabs.length) % tabs.length,
      ArrowRight: (now + 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setActive(tabs[next].id);
    list.current?.querySelectorAll<HTMLElement>("[role=tab]")[next]?.focus();
  };

  return (
    <div className="ui-tabs">
      <div ref={list} className="ui-tabs-list" role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`${base}-${tab.id}`}
            aria-controls={`${base}-${tab.id}-panel`}
            aria-selected={tab.id === active}
            tabIndex={tab.id === active ? 0 : -1}
            onClick={(event) => {
              setActive(tab.id);
              // Brings a tab that was cut off at the edge fully into view.
              event.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
            }}
          >
            {tab.label}
          </button>
        ))}
      </div>
      {tabs.map((tab) => (
        <div
          key={tab.id}
          id={`${base}-${tab.id}-panel`}
          className="ui-tabs-panel"
          role="tabpanel"
          aria-labelledby={`${base}-${tab.id}`}
          tabIndex={0}
          hidden={tab.id !== active}
        >
          {tab.content}
        </div>
      ))}
    </div>
  );
}
