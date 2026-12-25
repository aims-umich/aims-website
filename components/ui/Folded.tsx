"use client";

import { type ReactNode, useId, useState } from "react";
import { Disclosure } from "./parts";

/**
 * Long text that stands in full where there is room. On a phone it is cut after a few
 * lines until it is asked for, so that what follows is not far away. Use it for a text
 * that is much longer than those lines; `about` finishes the name for screen readers.
 */
export default function Folded({
  about,
  className,
  children,
}: {
  about: string;
  /** For the box of the text. */
  className?: string;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="ui-folded" data-open={open || undefined}>
      <div id={id} className={className}>
        {children}
      </div>
      <Disclosure
        label={open ? "Read less" : "Read more"}
        about={about}
        open={open}
        panel={id}
        onToggle={() => setOpen(!open)}
      />
    </div>
  );
}
