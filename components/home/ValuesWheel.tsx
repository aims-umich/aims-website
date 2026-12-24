"use client";

import Image from "next/image";
import { type KeyboardEvent, useState } from "react";
import { values } from "@/components/culture/values";
import Wheel, { chosenAt, turnTo } from "@/components/ui/Wheel";

const NAMES = values.map(({ title }) => title);

/**
 * The five values on the lab's wheel. Choosing one turns the wheel until that name
 * faces its photo. In markup it is a vertical tab list.
 */
export default function ValuesWheel() {
  const [turn, setTurn] = useState(0);
  const active = chosenAt(turn, values.length);

  const onKeyDown = (event: KeyboardEvent) => {
    const next = {
      ArrowDown: active + 1,
      ArrowRight: active + 1,
      ArrowUp: active - 1,
      ArrowLeft: active - 1,
      Home: 0,
      End: values.length - 1,
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const to = chosenAt(next, values.length);
    setTurn(turnTo(to, turn, values.length));
    document.getElementById(`value-tab-${values[to].id}`)?.focus({ preventScroll: true });
  };

  return (
    <div className="ui-wrap ui-halves values-stage">
      <Wheel
        names={NAMES}
        turn={turn}
        itemRole="presentation"
        role="tablist"
        aria-label="Core values"
        aria-orientation="vertical"
        onKeyDown={onKeyDown}
      >
        {({ index, offset }) => (
          <button
            type="button"
            role="tab"
            id={`value-tab-${values[index].id}`}
            aria-selected={offset === 0}
            aria-controls={`value-${values[index].id}`}
            tabIndex={offset === 0 ? 0 : -1}
            onClick={() => setTurn(turn + offset)}
          >
            {values[index].title}
          </button>
        )}
      </Wheel>

      <div className="values-panels">
        {values.map((value, i) => (
          <div
            key={value.id}
            role="tabpanel"
            id={`value-${value.id}`}
            aria-labelledby={`value-tab-${value.id}`}
            className="values-panel"
            data-active={i === active || undefined}
          >
            <h3 className="sr-only">{value.title}</h3>
            <div className="values-photo">
              <Image
                src={value.photo}
                alt={value.alt}
                fill
                sizes="(min-width: 900px) 50vw, 100vw"
                style={{ objectPosition: value.focus }}
              />
            </div>
            <p className="ui-body">{value.description}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
