import type { ComponentProps, CSSProperties, ReactNode } from "react";

/** The names fill the whole rim this many times, so it can keep turning the same way. */
const TURNS = 3;
const TICKS_PER_STEP = 5;
/** How many names show on each side of the chosen one. */
const REACH = 2;

const mod = (n: number, m: number) => ((n % m) + m) % m;

/** Which of `count` names a turn has brought to the index. */
export const chosenAt = (turn: number, count: number) => mod(turn, count);

/** The turn that brings a name to the index the short way round, where it is in sight. */
export const turnTo = (index: number, turn: number, count: number) =>
  turn + mod(index - turn + REACH, count) - REACH;

/** Rim marks on a circle of radius 100, one long mark at each name. */
const marks = (slots: number, long: boolean) =>
  Array.from({ length: slots * TICKS_PER_STEP }, (_, i) => i)
    .filter((i) => (i % TICKS_PER_STEP === 0) === long)
    .map((i) => {
      const a = (i / (slots * TICKS_PER_STEP)) * Math.PI * 2;
      const at = (r: number) => `${(r * Math.cos(a)).toFixed(2)} ${(r * Math.sin(a)).toFixed(2)}`;
      return `M${at(100)}L${at(long ? 103.4 : 101.6)}`;
    })
    .join("");

/**
 * The lab's flywheel: names ride its rim, and the one at the maize index is chosen. It
 * only shows `turn`, a count of names that may grow forever; the caller moves it, and
 * gives each name its own control. The stylesheet of the caller sizes it with `--rim`
 * (the radius), `--index` (from the left edge to the index) and `--name` (font size).
 */
export default function Wheel({
  names,
  turn,
  itemRole,
  className = "",
  children,
  ...list
}: {
  names: readonly string[];
  turn: number;
  /** The role of the box around each control, to match the `role` of the list. */
  itemRole: "listitem" | "presentation";
  /** The control of a name in sight. `slot` is its place on the rim, `offset` 0 at the index. */
  children: (at: { index: number; slot: number; offset: number }) => ReactNode;
} & Omit<ComponentProps<"div">, "children">) {
  const slots = names.length * TURNS;
  const step = 360 / slots;
  return (
    <div className={`ui-wheel ${className}`}>
      <svg
        viewBox="-104 -104 208 208"
        className="ui-wheel-rim"
        style={{ "--turn": -turn * step } as CSSProperties}
        aria-hidden
      >
        <circle r="100" />
        <path d={marks(slots, false)} />
        <path d={marks(slots, true)} className="ui-wheel-long" />
      </svg>
      <svg viewBox="-104 -104 208 208" className="ui-wheel-index" aria-hidden>
        <path d="M96.9 -15.35A98.1 98.1 0 0 1 96.9 15.35" />
      </svg>
      <div {...list}>
        {Array.from({ length: slots }, (_, slot) => {
          const index = slot % names.length;
          const offset = mod(slot - turn + REACH, slots) - REACH;
          const shown = offset <= REACH;
          return (
            <div
              key={slot}
              role={itemRole}
              className="ui-wheel-slot"
              data-distance={shown ? Math.abs(offset) : undefined}
              style={{ "--angle": (slot - turn) * step } as CSSProperties}
              aria-hidden={!shown || undefined}
            >
              {shown ? children({ index, slot, offset }) : <span>{names[index]}</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}
