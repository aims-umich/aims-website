"use client";

import { type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { ListTree, Rows3 } from "lucide-react";
import PeopleStatus from "./PeopleStatus";
import PeopleTree from "./PeopleTree";

const VIEWS = [
  { id: "status", label: "View By Status", Icon: Rows3 },
  { id: "group", label: "View By Group", Icon: ListTree },
] as const;

type View = (typeof VIEWS)[number]["id"];

const onScreen = (rect: DOMRect) => rect.bottom > 0 && rect.top < window.innerHeight;
/** A portrait inside a folded section has no place to glide to or from. */
const laidOut = (rect: DOMRect) => rect.width > 0;

/**
 * The two arrangements of the lab. On a switch, each portrait glides from its
 * place in the old view to its place in the new one, so the eye can follow it.
 */
export default function PeopleViews({ directory }: { directory: ReactNode }) {
  const [view, setView] = useState<View>("status");
  const [folded, setFolded] = useState<ReadonlySet<string>>(new Set());
  const stage = useRef<HTMLDivElement>(null);
  const before = useRef<Map<string, DOMRect> | null>(null);

  const portraits = () =>
    Array.from(stage.current?.querySelectorAll<HTMLElement>("[data-portrait]") ?? []);

  const show = (next: View) => {
    if (next === view) return;
    before.current = new Map(
      portraits()
        .map((el) => [el.dataset.portrait as string, el.getBoundingClientRect()] as const)
        .filter(([, rect]) => laidOut(rect)),
    );
    setView(next);
  };

  useLayoutEffect(() => {
    const from = before.current;
    before.current = null;
    if (!from || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const moves = portraits().flatMap((el) => {
      const was = from.get(el.dataset.portrait as string);
      const is = el.getBoundingClientRect();
      return was && laidOut(is) && (onScreen(was) || onScreen(is)) ? [{ el, was, is }] : [];
    });
    for (const { el, was, is } of moves)
      el.animate(
        [
          {
            transformOrigin: "0 0",
            transform: `translate(${was.left - is.left}px, ${was.top - is.top}px) scale(${was.width / is.width})`,
          },
          { transformOrigin: "0 0", transform: "none" },
        ],
        { duration: 290, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
      );
  }, [view]);

  const toggleFold = (title: string) =>
    setFolded((now) => {
      const next = new Set(now);
      if (!next.delete(title)) next.add(title);
      return next;
    });

  return (
    <>
      <div className="ui-wrap people-bar">
        <div className="people-switch" role="group" aria-label="Arrange people" data-view={view}>
          {VIEWS.map(({ id, label, Icon }) => (
            <button key={id} type="button" aria-pressed={view === id} onClick={() => show(id)}>
              <Icon size={18} strokeWidth={1.75} aria-hidden />
              {label}
            </button>
          ))}
        </div>
        {directory}
      </div>

      <div ref={stage} className="ui-wrap people-stage" key={view} data-view={view}>
        {view === "status" ? (
          <PeopleStatus folded={folded} onToggle={toggleFold} />
        ) : (
          <PeopleTree />
        )}
      </div>
    </>
  );
}
