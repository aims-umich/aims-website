"use client";

import { useEffect, useState } from "react";
import JumpLink from "@/components/ui/JumpLink";
import Wheel, { chosenAt, turnTo } from "@/components/ui/Wheel";

type Name = { id: string; title: string };

/**
 * The way through the five values, which are the sections that follow it. On wide
 * screens it is the lab's wheel, held beside the text and turned by reading or by
 * choosing a name. On small ones it is a row of the names under the header.
 */
export default function ValuesNav({ values }: { values: Name[] }) {
  const [turn, setTurn] = useState(0);
  const active = chosenAt(turn, values.length);

  useEffect(() => {
    const sections = values.map(({ id }) => document.getElementById(id)!);
    // Being read: the last section that has passed a line in the upper half of the
    // window, or the first one while none has. Read on every scroll rather than
    // observed, so that a jump over all five of them counts too.
    const read = () => {
      const line = window.innerHeight * 0.4;
      const passed = sections.findLastIndex((it) => it.getBoundingClientRect().top <= line);
      setTurn((now) => turnTo(Math.max(passed, 0), now, values.length));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, [values]);

  return (
    <>
      <nav className="life-strip" aria-label="Core values">
        <ul className="ui-wrap">
          {values.map(({ id, title }, i) => (
            <li key={id}>
              <JumpLink href={`#${id}`} aria-current={i === active ? "location" : undefined}>
                {title}
              </JumpLink>
            </li>
          ))}
        </ul>
      </nav>

      <nav className="life-track" aria-label="Core values">
        <Wheel
          className="life-wheel"
          names={values.map(({ title }) => title)}
          turn={turn}
          itemRole="listitem"
          role="list"
        >
          {({ index, offset }) => (
            <JumpLink
              href={`#${values[index].id}`}
              aria-current={offset === 0 ? "location" : undefined}
            >
              {values[index].title}
            </JumpLink>
          )}
        </Wheel>
      </nav>
    </>
  );
}
