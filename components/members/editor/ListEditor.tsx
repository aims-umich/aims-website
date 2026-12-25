"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import { ArrowDown, ArrowUp, Plus, X } from "lucide-react";
import { Button } from "@/components/ui/primitives";

/** Where the focus goes after a change: the control of a row, or the button that adds one. */
type Goal = { row: number; act: "field" | "up" | "down" | "remove" };

/**
 * A list to write in: every row has its field, buttons to move it up and down and one to
 * remove it, and Enter in a field starts the next row. The focus stays with the row that
 * was moved, so that a key can be pressed again.
 */
export default function ListEditor<Item>({
  noun,
  within,
  items,
  blank,
  nameOf,
  most,
  least = 0,
  onChange,
  field,
  below,
}: {
  /** "interest", as in "Add an interest". */
  noun: string;
  /** Finishes the names of the buttons, when a page has several lists of one noun. */
  within?: string;
  items: readonly Item[];
  /** A new row. */
  blank: Item;
  /** What a row is called for screen readers. */
  nameOf: (item: Item) => string;
  most: number;
  least?: number;
  onChange: (items: Item[]) => void;
  /** The control of a row. Spread `keys` on it, and keep its label hidden. */
  field: (item: Item, index: number, keys: { onKeyDown: (event: React.KeyboardEvent) => void }) => ReactNode;
  /** What else belongs to a row, in the full width under it. */
  below?: (item: Item, index: number) => ReactNode;
}) {
  const list = useRef<HTMLDivElement>(null);
  const goal = useRef<Goal | null>(null);
  const [said, setSaid] = useState("");

  useEffect(() => {
    if (!goal.current || !list.current) return;
    const { row, act } = goal.current;
    goal.current = null;
    const rows = list.current.querySelectorAll(":scope > ol > li");
    const at = rows[Math.min(row, rows.length - 1)];
    const find = (what: string) =>
      at?.querySelector<HTMLElement>(`:scope > .editor-row [data-act="${what}"]:not(:disabled)`);
    const target =
      act === "field"
        ? at?.querySelector<HTMLElement>(":scope > .editor-row .ui-input")
        : (find(act) ?? find("up") ?? find("down") ?? find("remove"));
    (target ?? list.current.querySelector<HTMLElement>(":scope > .editor-add button"))?.focus();
  }, [items]);

  const isFull = items.length >= most;
  const nameAt = (i: number) => nameOf(items[i]).trim() || `${noun} ${i + 1}`;
  const about = within ? ` ${within}` : "";

  const add = (at: number) => {
    if (isFull) return;
    goal.current = { row: at, act: "field" };
    onChange([...items.slice(0, at), blank, ...items.slice(at)]);
  };
  const move = (from: number, by: 1 | -1) => {
    const to = from + by;
    const next = [...items];
    [next[from], next[to]] = [next[to], next[from]];
    goal.current = { row: to, act: by < 0 ? "up" : "down" };
    setSaid(`${nameAt(from)} is now ${to + 1} of ${items.length}.`);
    onChange(next);
  };
  const remove = (at: number) => {
    goal.current = { row: at, act: "remove" };
    setSaid(`${nameAt(at)} was removed.`);
    onChange(items.filter((_, i) => i !== at));
  };

  return (
    <div ref={list} className="editor-list">
      {items.length > 0 && (
        <ol>
          {items.map((item, i) => {
            const button = (act: Goal["act"], words: string, off: boolean, run: () => void, icon: ReactNode) => (
              <button
                type="button"
                data-act={act}
                disabled={off}
                title={words}
                aria-label={`${words}: ${nameAt(i)}${about}`}
                onClick={run}
              >
                {icon}
              </button>
            );
            return (
              <li key={i}>
                <div className="editor-row">
                  {field(item, i, {
                    onKeyDown: (event) => {
                      if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                      event.preventDefault();
                      add(i + 1);
                    },
                  })}
                  <div className="editor-tools">
                    {button("up", "Move up", i === 0, () => move(i, -1), <ArrowUp size={17} strokeWidth={1.75} aria-hidden />)}
                    {button("down", "Move down", i === items.length - 1, () => move(i, 1), <ArrowDown size={17} strokeWidth={1.75} aria-hidden />)}
                    {button("remove", "Remove", items.length <= least, () => remove(i), <X size={17} strokeWidth={1.75} aria-hidden />)}
                  </div>
                </div>
                {below?.(item, i)}
              </li>
            );
          })}
        </ol>
      )}
      <div className="editor-add">
        <Button small disabled={isFull} onClick={() => add(items.length)}>
          <Plus size={17} strokeWidth={1.75} aria-hidden />
          Add {/^[aeiou]/.test(noun) ? "an" : "a"} {noun}
          {within && <span className="sr-only">{about}</span>}
        </Button>
        {isFull && <span className="ui-caption">{most} is the most.</span>}
      </div>
      <p className="sr-only" role="status">
        {said}
      </p>
    </div>
  );
}
